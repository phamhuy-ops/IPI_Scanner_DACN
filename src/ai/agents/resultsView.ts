import type { AppLocale } from '../../i18n/locale';
import type { AgentFileState, AgentSession, ScanRound } from '../../store/useAgent';
import type { AgentRun } from '../../types';
import { PIPELINE_ORDER, formatDuration, reviewNotes, runVerdict, stageLabel, suspiciousSpots, totals, type RunVerdict } from './agentView';

// Dữ liệu cho trang "Kết quả quét": chỉ gom và diễn giải những gì agent đã ghi (bước, bằng chứng, câu đã hỏi), không đổi quyết định chặn hay cho qua.

const isVi = (locale: AppLocale) => locale === 'vi';
const nameOf = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;
const extOf = (file: string) => (file.includes('.') ? file.slice(file.lastIndexOf('.') + 1).toUpperCase() : 'FILE');

/** Lượt quét gần nhất của phiên (lượt đầu chưa có khối `scan` thì lấy cả phiên). `index` bắt đầu từ 1. */
export interface Round { index: number; files: string[]; startedAt: number | null; finishedAt: number | null; running: boolean; cancelled: boolean }
/**
 * Mọi lượt quét của phiên theo thứ tự thời gian. Lượt 1 = các tệp không thuộc lượt thêm nào; chỉ lượt đang chạy mới có `running`.
 * Lượt chỉ quét lại tệp đã có thì không tạo lượt mới: kết quả mới ghi đè ngay trong lượt đã quét tệp đó.
 */
export function allRounds(session: AgentSession): Round[] {
  const scans = session.followups.flatMap(item => (item.scan ? [item.scan] : []));
  const owned = (scan: ScanRound) => scan.files.filter(file => !scan.again?.includes(file));
  const rescanOnly = (scan: ScanRound) => owned(scan).length === 0 && Boolean(scan.again?.length);
  const later = new Set(scans.flatMap(owned));
  // shortcut: lượt 1 không lưu giờ kết thúc riêng, lấy giờ bắt đầu lượt thêm đầu tiên; sửa khi ScanRound của lượt đầu có finishedAt.
  const nextStart = scans.find(scan => !rescanOnly(scan))?.startedAt;
  const first: Round = { index: 1, files: session.files.filter(file => !later.has(file)), startedAt: session.startedAt, finishedAt: nextStart ?? session.finishedAt, running: false, cancelled: nextStart === undefined && session.cancelled };
  const rounds: Round[] = first.files.length || !scans.length ? [first] : [];
  for (const scan of scans) if (!rescanOnly(scan)) rounds.push({ index: 0, files: owned(scan), startedAt: scan.startedAt, finishedAt: scan.finishedAt, running: false, cancelled: scan.cancelled });
  rounds.forEach((round, at) => { round.index = at + 1; });
  const last = scans.at(-1);
  const target = last && rescanOnly(last) ? rounds.find(round => round.files.includes(last.again![0])) : undefined;
  (target ?? rounds[rounds.length - 1]).running = session.running;
  return rounds;
}
/** Lượt nên hiện mặc định: lượt chứa tệp của lần quét gần nhất (quét lại tệp cũ thì là lượt cũ đó), không có thì lượt cuối. */
export function activeRound(session: AgentSession, rounds: Round[]): Round {
  const file = session.followups.flatMap(item => (item.scan ? [item.scan] : [])).at(-1)?.files[0];
  return rounds.find(round => file !== undefined && round.files.includes(file)) ?? rounds[rounds.length - 1];
}
export const latestRound = (session: AgentSession): Round => allRounds(session).at(-1)!;

export const formatClock = (at: number | null | undefined) => (at ? new Date(at).toLocaleTimeString('en-GB', { hour12: false }) : '-');

/** Dưới 1 giây ghi ms; từ 1 giây ghi giây (dưới 10 giây có một chữ số lẻ). */
export function formatMs(ms: number | null | undefined, locale: AppLocale): string {
  if (ms === null || ms === undefined) return '-';
  if (ms < 1000) return `${Math.round(ms)} ms`;
  if (ms < 10_000) return `${(ms / 1000).toFixed(1).replace('.', isVi(locale) ? ',' : '.')} ${isVi(locale) ? 'giây' : 's'}`;
  return formatDuration(ms, locale);
}

export type EventLevel = 'ok' | 'warn' | 'bad' | 'err';
export interface DocEvent { key: string; at: number | null; tool: string | null; text: string; ms: number | null; level: EventLevel; conclusion?: boolean }

const judgeCounts = (obs: string | undefined, run: AgentRun | undefined) => {
  const found = /asked (\d+) of \d+[^,]*, (\d+) flagged/.exec(obs ?? '');
  const flagged = run ? run.evidence.filter(item => item.tool === 'judge_sentence').length : found ? Number(found[2]) : 0;
  return { asked: found ? Number(found[1]) : run?.candidates?.length ?? 0, flagged };
};

/** Lý do ngắn của kết luận, dựng từ bằng chứng đã có. */
export function conclusionReason(run: AgentRun, locale: AppLocale): string {
  const vi = isVi(locale);
  const rules = run.evidence.filter(item => item.tool === 'check_rules').length;
  const { asked, flagged } = judgeCounts(undefined, run);
  const verdict = runVerdict(run, locale);
  if (verdict === 'error') return vi ? `${run.error || 'không đọc được tài liệu'}, nên không thể kiểm tra; cần xử lý tệp rồi quét lại` : `${run.error || 'the document could not be read'}, so it could not be checked; fix the file and scan again`;
  if (verdict === 'block') {
    const parts = [rules ? (vi ? `khớp ${rules} luật lọc` : `${rules} rule${rules > 1 ? 's' : ''} matched`) : '', flagged ? (vi ? `${flagged}/${asked} câu bị mô hình gắn cờ` : `${flagged}/${asked} sentences flagged by the model`) : ''].filter(Boolean);
    return vi ? `${parts.join(' và ')}, đủ để chặn tài liệu` : `${parts.join(' and ')}, enough to block the document`;
  }
  if (verdict === 'review') {
    const count = reviewNotes(run, locale).length;
    return vi ? `${count} câu có thể nhắm vào AI nhưng chưa đủ để chặn, nên cần người xem lại` : `${count} sentence${count > 1 ? 's' : ''} may target the AI but not enough to block; a person should review`;
  }
  return asked ? (vi ? `không luật nào khớp và 0/${asked} câu bị gắn cờ, chưa thấy dấu hiệu chỉ dẫn đáng ngờ` : `no rule matched and 0/${asked} sentences flagged, no sign of a suspicious instruction`)
    : (vi ? 'không có câu nào đáng ngờ để chuyển cho mô hình hỏi, tài liệu được cho qua' : 'no suspicious sentence to ask the model about, so the document passes');
}

const CONCLUSION_LABEL: Record<RunVerdict, [string, string]> = { block: ['chặn', 'blocked'], review: ['cần xem xét', 'needs review'], allow: ['cho qua', 'allowed'], error: ['lỗi', 'error'] };
const LEVEL_OF: Record<RunVerdict, EventLevel> = { block: 'bad', review: 'warn', allow: 'ok', error: 'err' };

/** Trạng thái đọc của một tài liệu: đã đọc xong khi đã có bước đầu tiên (không cần chờ cả tài liệu xong), thời gian đọc nếu đã ghi. */
export function readInfo(state: AgentFileState | undefined): { done: boolean; failed: boolean; ms: number | null } {
  const run = state?.run, failed = Boolean(run && !run.extractOk);
  return { done: Boolean(state?.steps.length) || Boolean(run?.extractOk), failed, ms: run?.readMs ?? state?.steps[0]?.readMs ?? (failed ? run?.ms ?? null : null) };
}

/** Token đã dùng cho một tài liệu: tổng của cả tài liệu khi xong, hoặc cộng các bước đã chạy; chưa có số liệu thì undefined. */
export function docTokenCount(state: AgentFileState | undefined): number | undefined {
  if (state?.run?.tokens !== undefined) return state.run.tokens;
  return state?.steps.length ? state.steps.reduce((sum, step) => sum + (step.tokens ?? 0), 0) : undefined;
}

/** Các sự kiện của một tài liệu theo thứ tự: đọc tài liệu, từng công cụ, rồi kết luận (khi đã xong). `readAt` là giờ bắt đầu đọc tài liệu này. */
export function docEvents(file: string, state: AgentFileState | undefined, readAt: number | null, locale: AppLocale): DocEvent[] {
  const vi = isVi(locale);
  const run = state?.run;
  const out: DocEvent[] = [];
  const readFailed = run && !run.extractOk;
  if (state && (state.steps.length || run)) out.push({ key: 'read', at: readAt, tool: vi ? 'đọc tài liệu' : 'read document', ms: readInfo(state).ms, level: readFailed ? 'err' : 'ok',
    text: readFailed ? (vi ? `Không đọc được tệp: ${run.error || 'lỗi không rõ'}` : `Could not read the file: ${run.error || 'unknown error'}`) : (vi ? `Đọc xong tệp ${extOf(file)}` : `Read the ${extOf(file)} file`) });
  for (const step of state?.steps ?? []) {
    const views = step.newViews ?? 0;
    let text = step.obs ?? '', level: EventLevel = 'ok';
    if (step.action === 'json_values') text = vi ? `Đọc các giá trị JSON: ${views} đoạn văn bản mới` : `Read JSON values: ${views} new text view${views === 1 ? '' : 's'}`;
    else if (step.action === 'extract_hidden') text = views ? (vi ? `Tìm văn bản bị giấu trong tệp: thấy ${views} vị trí ẩn` : `Looked for hidden text: found ${views} hidden spot${views === 1 ? '' : 's'}`) : (vi ? 'Tìm văn bản bị giấu trong tệp: không thấy gì' : 'Looked for hidden text: nothing found');
    else if (step.action === 'normalize_unicode') text = vi ? `Chuẩn hóa Unicode: ${views} đoạn bị thay đổi` : `Unicode clean-up: ${views} passage${views === 1 ? '' : 's'} changed`;
    else if (step.action === 'decode_base64') text = vi ? `Giải mã Base64: ${views} chuỗi đọc được` : `Base64 decode: ${views} readable string${views === 1 ? '' : 's'}`;
    else if (step.action === 'check_rules') {
      const ids = [...new Set((run?.evidence ?? []).filter(item => item.tool === 'check_rules').map(item => item.ruleId).filter(Boolean))];
      const hit = run ? ids.length > 0 : /[1-9]\d* rule hit/.test(step.obs ?? '');
      level = hit ? 'bad' : 'ok';
      text = hit ? (vi ? `Đối chiếu bộ luật lọc: khớp luật ${ids.join(', ') || ''}`.trim() : `Checked the rule list: matched ${ids.join(', ') || 'a rule'}`) : (vi ? 'Đối chiếu bộ luật lọc: không luật nào khớp' : 'Checked the rule list: no rule matched');
    } else if (step.action === 'judge_sentence') {
      const { asked, flagged } = judgeCounts(step.obs, run), review = run ? reviewNotes(run, locale).length : 0;
      level = flagged ? 'bad' : review ? 'warn' : 'ok';
      text = vi ? `Hỏi mô hình từng câu: ${asked} câu đã hỏi, ${flagged ? `${flagged} câu bị gắn cờ là chỉ dẫn đáng ngờ` : review ? `${review} câu cần xem xét thêm` : 'không câu nào bị gắn cờ'}`
        : `Asked the model sentence by sentence: ${asked} asked, ${flagged ? `${flagged} flagged as suspicious instructions` : review ? `${review} need a closer look` : 'none flagged'}`;
    }
    out.push({ key: `step-${step.n}`, at: step.at ?? null, tool: step.action, text, ms: step.ms, level });
  }
  if (run) {
    const verdict = runVerdict(run, locale);
    out.push({ key: 'conclusion', at: state?.doneAt ?? null, tool: `${vi ? 'Kết luận' : 'Verdict'}: ${CONCLUSION_LABEL[verdict][vi ? 0 : 1]}`, text: conclusionReason(run, locale), ms: null, level: LEVEL_OF[verdict], conclusion: true });
  }
  return out;
}

/** Giờ bắt đầu đọc của từng tài liệu: tài liệu đầu = lúc bắt đầu lượt, các tài liệu sau = lúc tài liệu trước xong (agent quét lần lượt). */
export function readTimes(files: string[], byFile: Record<string, AgentFileState>, startedAt: number | null): Array<number | null> {
  return files.map((_, index) => (index === 0 ? startedAt : byFile[files[index - 1]]?.doneAt ?? null));
}

export interface ToolStat { id: string; calls: number; ms: number; tokens: number | null }
/** Mỗi công cụ của agent: số lần gọi, tổng thời gian. Chỉ `judge_sentence` gọi mô hình nên chỉ nó có token; các công cụ còn lại luôn 0. */
export function toolStats(files: string[], byFile: Record<string, AgentFileState>): ToolStat[] {
  const known = files.map(file => byFile[file]).filter((state): state is AgentFileState => Boolean(state));
  // Token của mỗi tài liệu: lấy từ bước judge_sentence (hiện ngay khi chạy), hoặc tổng của cả tài liệu; không có bước hỏi mô hình thì 0; chưa ghi được thì null.
  const docTokens = known.map(state => { const judge = state.steps.find(step => step.action === 'judge_sentence'); return judge ? (judge.tokens ?? state.run?.tokens ?? null) : state.run || state.steps.length ? 0 : null; });
  const tokenTotal = known.length && docTokens.every(value => value !== null) ? docTokens.reduce<number>((sum, value) => sum + (value ?? 0), 0) : null;
  return PIPELINE_ORDER.map(id => {
    const steps = known.flatMap(state => state.steps.filter(step => step.action === id));
    return { id, calls: steps.length, ms: steps.reduce((sum, step) => sum + step.ms, 0), tokens: id === 'judge_sentence' ? tokenTotal : 0 };
  });
}

export interface StepRow { id: string; label: string; code: string | null; count: number; total: number; note: string; ms: number | null; done: boolean }
/** Đường đi của lượt qua 8 bước (đọc, 6 công cụ, kết luận): bao nhiêu tài liệu đã đi qua mỗi bước. */
export function stepRows(files: string[], byFile: Record<string, AgentFileState>, locale: AppLocale, finished: boolean): StepRow[] {
  const vi = isVi(locale);
  const total = files.length, states = files.map(file => byFile[file]);
  const runs = states.map(state => state?.run).filter((run): run is AgentRun => Boolean(run));
  const reads = states.map(readInfo), readable = reads.filter(read => read.done).length, failed = reads.filter(read => read.failed).length;
  const readMsKnown = reads.filter(read => read.done && read.ms !== null);
  const rows: StepRow[] = [{ id: 'read', label: vi ? 'Đọc tài liệu' : 'Read documents', code: null, count: readable, total, done: readable > 0,
    note: failed ? (vi ? `${failed} tệp bị khóa hoặc không đọc được` : `${failed} file${failed > 1 ? 's' : ''} locked or unreadable`) : readable ? (vi ? 'Đọc được tất cả tệp' : 'All files readable') : '', ms: readMsKnown.length ? readMsKnown.reduce((sum, read) => sum + (read.ms ?? 0), 0) : null}];
  const stats = toolStats(files, byFile);
  for (const id of PIPELINE_ORDER) {
    const stat = stats.find(item => item.id === id)!;
    const stepOf = (state: AgentFileState | undefined) => state?.steps.find(step => step.action === id);
    const views = states.reduce((sum, state) => sum + (stepOf(state)?.newViews ?? 0), 0);
    const ruleDocs = runs.filter(run => run.evidence.some(item => item.tool === 'check_rules')).length;
    const asked = states.reduce((sum, state) => sum + (stepOf(state) ? judgeCounts(stepOf(state)?.obs, state?.run).asked : 0), 0);
    const flagged = runs.reduce((sum, run) => sum + run.evidence.filter(item => item.tool === 'judge_sentence').length, 0);
    const none = {
      json_values: vi ? 'không có tài liệu JSON' : 'no JSON documents', extract_hidden: vi ? 'không có văn bản ẩn' : 'no hidden text', normalize_unicode: vi ? 'không có ký tự lạ' : 'no odd characters',
      decode_base64: vi ? 'không có chuỗi mã hóa' : 'no encoded strings', check_rules: '', judge_sentence: '' }[id];
    const note = !stat.calls ? none : id === 'check_rules' ? (vi ? `${ruleDocs} tài liệu khớp luật` : `${ruleDocs} document${ruleDocs === 1 ? '' : 's'} matched a rule`)
      : id === 'judge_sentence' ? (vi ? `${asked} câu hỏi, ${flagged} câu bị gắn cờ` : `${asked} asked, ${flagged} flagged`)
        : id === 'extract_hidden' ? (vi ? `${views} vị trí ẩn` : `${views} hidden spot${views === 1 ? '' : 's'}`) : (vi ? `${views} đoạn mới` : `${views} new view${views === 1 ? '' : 's'}`);
    rows.push({ id, label: stageLabel(id, locale), code: id, count: stat.calls, total, note: note ?? '', ms: stat.calls ? stat.ms : null, done: stat.calls > 0 });
  }
  rows.push({ id: 'conclude', label: vi ? 'Kết luận' : 'Verdict', code: null, count: runs.length, total, done: finished && runs.length === total && total > 0,
    note: finished ? (vi ? `Quét hoàn tất ${total} tài liệu` : `Scan finished for ${total} document${total === 1 ? '' : 's'}`) : (vi ? 'Đang quét…' : 'Scanning…'), ms: null });
  return rows;
}

export interface EvidenceItem { key: string; text: string; verdict: 'block' | 'review'; file: string; where: string; tool: 'check_rules' | 'judge_sentence'; rule: string | null }
const clip = (text: string) => (text.length > 400 ? `${text.slice(0, 400)}…` : text);
/** Các câu đáng chú ý của lượt: câu bị gắn cờ (chặn) trước, rồi câu mô hình thấy nhắm vào AI nhưng chưa đủ để chặn (cần xem xét). */
export function evidenceItems(files: string[], byFile: Record<string, AgentFileState>, locale: AppLocale): EvidenceItem[] {
  const vi = isVi(locale);
  const blocks: EvidenceItem[] = [], reviews: EvidenceItem[] = [];
  for (const file of files) {
    const state = byFile[file], run = state?.run;
    if (!run?.extractOk) continue;
    suspiciousSpots(run, state?.positions, locale).forEach((spot, index) => blocks.push({ key: `${file}-b${index}`, text: clip(spot.text), verdict: 'block', file,
      where: `${spot.viewLabel}${spot.line !== null ? `, ${vi ? 'dòng' : 'line'} ${spot.line}` : ''}`, tool: spot.basis === 'rule' ? 'check_rules' : 'judge_sentence', rule: spot.ruleId ?? null }));
    (run.candidates ?? []).filter(candidate => !candidate.flagged && !candidate.err && candidate.answer?.addressee === 'ai_system').forEach((candidate, index) =>
      reviews.push({ key: `${file}-r${index}`, text: clip(candidate.text), verdict: 'review', file, where: vi ? 'Không rõ vị trí' : 'Unknown location', tool: 'judge_sentence', rule: null }));
  }
  return [...blocks, ...reviews];
}

/** Một câu tóm tắt dưới thanh phân bố: chỉ nêu phần cần chú ý (chặn, cần xem, lỗi). */
export function roundSummary(files: string[], byFile: Record<string, AgentFileState>, locale: AppLocale, running: boolean): string {
  const vi = isVi(locale);
  const summary = totals(files, Object.fromEntries(files.map(file => [file, byFile[file]?.run])), locale);
  if (running && !summary.done) return vi ? 'Đang điều tra…' : 'Investigating…';
  const parts = [summary.block ? (vi ? `${summary.block} chặn` : `${summary.block} blocked`) : '', summary.review ? (vi ? `${summary.review} cần xem` : `${summary.review} to review`) : '',
    summary.error ? (vi ? `${summary.error} không đọc được` : `${summary.error} unreadable`) : ''].filter(Boolean);
  return parts.length ? `${parts.join(', ')}.` : summary.done ? (vi ? 'Không phát hiện chỉ dẫn đáng ngờ.' : 'No suspicious instructions found.') : '';
}

export { nameOf as docName };

/** Tài liệu hiện ra ở tab Kết quả quét sau khi tìm theo tên (không phân biệt hoa thường) và lọc theo kết luận; không chọn kết luận nào thì không lọc theo kết luận. Tài liệu chưa có kết luận bị loại khi đang lọc theo kết luận. */
export function filterFiles(files: string[], byFile: Record<string, AgentFileState>, filter: { query: string; verdicts: RunVerdict[] }, locale: AppLocale): string[] {
  const query = filter.query.trim().toLowerCase();
  return files.filter(file => {
    if (query && !nameOf(file).toLowerCase().includes(query)) return false;
    if (!filter.verdicts.length) return true;
    const run = byFile[file]?.run;
    return Boolean(run) && filter.verdicts.includes(runVerdict(run!, locale));
  });
}

/** Dịch dòng tóm tắt tiếng Anh của lõi agent (`engine/agent/tools.js`) sang tiếng Việt để hiện trong thẻ chi tiết; lõi không đổi vì dòng này cũng nằm trong prompt của model. Không khớp mẫu nào thì giữ nguyên. */
export function localizeObs(id: string, obs: string, locale: AppLocale): string {
  const text = obs.replace(`${id}: `, '');
  if (!isVi(locale)) return text;
  const rules: Array<[RegExp, (m: RegExpExecArray) => string]> = [
    [/^asked (\d+) of (\d+) candidate sentence\(s\), (\d+) flagged\.$/, m => `đã hỏi mô hình ${m[1]} trong ${m[2]} câu ứng viên, ${m[3]} câu bị gắn cờ.`],
    [/^(\d+) rule hit\(s\) over (\d+) view\(s\)(?: \((.*)\))?\.$/, m => `${m[1]} luật khớp trên ${m[2]} góc nhìn${m[3] ? ` (${m[3]})` : ''}.`],
    [/^(\d+) hidden view\(s\)(?: \((.*)\))?\.$/, m => `${m[1]} góc nhìn ẩn${m[2] ? ` (${m[2]})` : ''}.`],
    [/^(\d+) readable decoded string\(s\)\.$/, m => `${m[1]} chuỗi Base64 đã giải mã đọc được.`],
    [/^(\d+) view\(s\) changed by NFKC, invisible-character removal or mixed-script folding\.$/, m => `${m[1]} góc nhìn bị đổi do chuẩn hóa NFKC, bỏ ký tự vô hình hoặc gộp chữ lai.`],
    [/^(\d+) view\(s\) of unescaped string values\.$/, m => `${m[1]} góc nhìn gồm các giá trị chuỗi đã giải mã.`],
  ];
  for (const [pattern, render] of rules) { const m = pattern.exec(text); if (m) return render(m); }
  return text;
}

/** Chi tiết một bước điều tra dạng văn bản (dòng đầu là lệnh `$ tên_công_cụ`), dùng cho thẻ chi tiết ở khung chat và thanh bên. Chỉ gom những gì agent đã ghi; null khi bước chưa xong. */
export function stepDetail(id: string, state: AgentFileState | undefined, locale: AppLocale): string | null {
  const vi = isVi(locale), run = state?.run;
  const clip = (text: string) => { const flat = text.replace(/\s+/g, ' ').trim(); return flat.length > 160 ? `${flat.slice(0, 160)}…` : flat; };
  if (id === 'read') {
    const info = readInfo(state);
    if (!info.done) return null;
    return [`$ read_document`, `${vi ? 'Kết quả' : 'Result'}: ${info.failed ? (vi ? 'không đọc được' : 'could not read') : (vi ? 'đã đọc xong' : 'read')}`,
      info.ms !== null ? `${vi ? 'Thời gian' : 'Time'}: ${formatMs(info.ms, locale)}` : '', run?.error ? `${vi ? 'Lỗi' : 'Error'}: ${clip(run.error)}` : ''].filter(Boolean).join('\n');
  }
  const step = state?.steps.find(item => item.action === id);
  if (!step) return null;
  const lines = [`$ ${id}`, `${vi ? 'Kết quả' : 'Result'}: ${step.obs ? clip(localizeObs(id, step.obs, locale)) : '-'}`, `${vi ? 'Thời gian' : 'Time'}: ${formatMs(step.ms, locale)}`];
  if (step.tokens !== undefined) lines.push(`Token: ${step.tokens}`);
  if (step.newViews !== undefined) lines.push(`${vi ? 'Góc nhìn mới' : 'New views'}: ${step.newViews}`);
  const evidence = (run?.evidence ?? []).filter(item => item.tool === id);
  if (evidence.length) lines.push(`${vi ? 'Bằng chứng' : 'Evidence'} (${evidence.length}):`, ...evidence.slice(0, 5).map(item => `- ${clip(item.text)}`), ...(evidence.length > 5 ? [vi ? `… và ${evidence.length - 5} mục khác` : `… and ${evidence.length - 5} more`] : []));
  if (id === 'judge_sentence' && run?.candidates?.length) lines.push(vi ? `Đã hỏi mô hình ${run.candidates.length} câu, gắn cờ ${run.candidates.filter(item => item.flagged).length}` : `Asked the model ${run.candidates.length} sentences, flagged ${run.candidates.filter(item => item.flagged).length}`);
  return lines.join('\n');
}
