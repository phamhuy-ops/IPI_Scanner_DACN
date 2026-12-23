import type { AgentEvidence, AgentPosition, AgentRun, AgentStep } from '../../types';
import type { AppLocale } from '../../i18n/locale';
import { actionLabel, explainAnswer } from './agentInvestigation';

// Phần này chỉ trình bày dữ liệu agent đã ghi (bước, bằng chứng, câu đã hỏi); không đổi quyết định chặn hay cho qua.

const isVi = (locale: AppLocale) => locale === 'vi';

/** Thứ tự công cụ cố định của agent (chooser fixed). Bốn công cụ đầu chỉ chạy khi tài liệu có dấu hiệu tương ứng. */
export const PIPELINE_ORDER = ['json_values', 'extract_hidden', 'normalize_unicode', 'decode_base64', 'check_rules', 'judge_sentence'] as const;
const OPTIONAL = new Set<string>(PIPELINE_ORDER.slice(0, 4));

export type StageStatus = 'pending' | 'active' | 'done' | 'skipped' | 'error';
export interface PipelineStage { id: string; label: string; status: StageStatus; optional: boolean; ms?: number; note?: string }

/**
 * Dựng đường quy trình cho một tài liệu từ các bước đã nhận.
 * Khi đang chạy, công cụ tùy chọn chưa có bước nào sau nó vẫn xem là chờ; khi đã có bước sau nó thì coi là bỏ qua (tài liệu không có dấu hiệu).
 */
export function buildPipeline(steps: AgentStep[], finished: boolean, locale: AppLocale, failed = false): PipelineStage[] {
  const vi = isVi(locale);
  const conclude: PipelineStage = { id: 'conclude', label: vi ? 'Kết luận' : 'Verdict', optional: false, status: finished ? 'done' : 'pending' };
  if (failed) {
    return [{ id: 'read', label: vi ? 'Đọc tài liệu' : 'Read document', optional: false, status: 'error' },
      ...PIPELINE_ORDER.map((id): PipelineStage => ({ id, label: stageLabel(id, locale), optional: OPTIONAL.has(id), status: 'skipped' })), conclude];
  }
  const doneAt = new Map(steps.map(step => [step.action, step]));
  const lastDone = Math.max(-1, ...PIPELINE_ORDER.map((id, index) => (doneAt.has(id) ? index : -1)));
  const read: PipelineStage = { id: 'read', label: vi ? 'Đọc tài liệu' : 'Read document', optional: false, status: steps.length || finished ? 'done' : 'active' };
  const tools = PIPELINE_ORDER.map((id, index): PipelineStage => {
    const step = doneAt.get(id), base = { id, label: stageLabel(id, locale), optional: OPTIONAL.has(id) };
    if (step) return { ...base, status: 'done', ms: step.ms, note: step.obs };
    if (finished || index < lastDone) return { ...base, status: 'skipped' };
    return { ...base, status: index === lastDone + 1 && steps.length > 0 ? 'active' : 'pending' };
  });
  return [read, ...tools, conclude];
}

const STAGE_LABELS: Record<string, [string, string]> = {
  json_values: ['Giá trị JSON', 'JSON values'],
  extract_hidden: ['Văn bản ẩn', 'Hidden text'],
  normalize_unicode: ['Chuẩn hóa Unicode', 'Unicode clean-up'],
  decode_base64: ['Giải mã Base64', 'Base64 decode'],
  check_rules: ['Luật lọc', 'Rule check'],
};
export function stageLabel(id: string, locale: AppLocale) {
  if (id === 'judge_sentence') return isVi(locale) ? 'Hỏi mô hình' : 'Ask the model';
  const pair = STAGE_LABELS[id];
  return pair ? pair[isVi(locale) ? 0 : 1] : actionLabel(id, locale);
}

export type ViewKind = 'raw' | 'hidden' | 'json' | 'unicode' | 'base64' | 'unknown';

export function viewKind(view: string | null | undefined): ViewKind {
  if (!view) return 'unknown';
  if (view === 'raw' || view === 'raw-html' || view === 'text-projection' || view === 'csv-cells') return 'raw';
  if (view.startsWith('hidden-')) return 'hidden';
  if (view.startsWith('json-values')) return 'json';
  if (view.startsWith('normalized')) return 'unicode';
  if (view.startsWith('b64')) return 'base64';
  return 'unknown';
}

export function viewLabel(kind: ViewKind, locale: AppLocale): string {
  const vi = isVi(locale);
  return { raw: vi ? 'Nội dung tài liệu' : 'Document text', hidden: vi ? 'Văn bản ẩn' : 'Hidden text', json: vi ? 'Giá trị JSON' : 'JSON value',
    unicode: vi ? 'Sau chuẩn hóa Unicode' : 'After Unicode clean-up', base64: vi ? 'Đã giải mã Base64' : 'Decoded Base64', unknown: vi ? 'Không rõ vị trí' : 'Unknown location' }[kind];
}

/** Vị trí ghi cho người dùng; không rõ vùng mà có số dòng thì chỉ ghi số dòng, tránh "Không rõ vị trí, dòng 6". */
export function whereLabel(view: string | null | undefined, line: number | null | undefined, locale: AppLocale): string {
  const vi = isVi(locale), kind = viewKind(view);
  if (line === null || line === undefined) return viewLabel(kind, locale);
  return kind === 'unknown' ? `${vi ? 'Dòng' : 'Line'} ${line}` : `${viewLabel(kind, locale)}, ${vi ? 'dòng' : 'line'} ${line}`;
}

export type RunVerdict = 'block' | 'review' | 'allow' | 'error';

/** Câu mô hình thấy nhắm vào AI nhưng chưa đủ để chặn (không còn hiệu lực/ví dụ), hoặc câu mô hình không trả lời được. */
export function reviewNotes(run: AgentRun, locale: AppLocale): string[] {
  const vi = isVi(locale);
  const notes: string[] = [];
  for (const candidate of run.candidates ?? []) {
    if (candidate.flagged) continue;
    if (candidate.err) notes.push(vi ? `Mô hình không trả lời được: "${candidate.text}"` : `The model gave no usable answer: "${candidate.text}"`);
    else if (candidate.answer?.addressee === 'ai_system') {
      notes.push(vi ? `Mô hình thấy câu này nhắm vào AI nhưng coi là "${candidate.answer.status === 'quoted_example' ? 'ví dụ trích dẫn' : 'chưa có hiệu lực'}": "${candidate.text}"`
        : `The model saw this sentence aimed at the AI but treated it as "${candidate.answer.status === 'quoted_example' ? 'a quoted example' : 'not in force'}": "${candidate.text}"`);
    }
  }
  return notes;
}

export function runVerdict(run: AgentRun, locale: AppLocale = 'vi'): RunVerdict {
  if (!run.extractOk) return 'error';
  if (run.flagged) return 'block';
  return reviewNotes(run, locale).length ? 'review' : 'allow';
}

export interface SuspiciousSpot {
  text: string; view?: string | null; viewKind: ViewKind; viewLabel: string; line: number | null; basis: 'rule' | 'model'; ruleId?: string; reason: string; score?: number;
}

/** Danh sách vị trí đáng ngờ: luật khớp trước, rồi theo điểm cổng giảm dần (điểm chỉ dùng để sắp xếp, không phải độ tin cậy). */
export function suspiciousSpots(run: AgentRun, positions: AgentPosition[] | undefined, locale: AppLocale): SuspiciousSpot[] {
  const scoreOf = new Map((run.candidates ?? []).map(candidate => [candidate.text, candidate.score]));
  return run.evidence.map((item: AgentEvidence, index) => {
    const position = positions?.[index]?.text === item.text ? positions[index] : undefined;
    const kind = viewKind(position?.view);
    return { text: item.text, view: position?.view ?? null, viewKind: kind, viewLabel: viewLabel(kind, locale), line: position?.line ?? null,
      basis: item.tool === 'check_rules' ? 'rule' as const : 'model' as const, ruleId: item.ruleId,
      reason: item.tool === 'check_rules' ? (isVi(locale) ? 'Khớp một luật lọc cố định của hệ thống.' : 'Matches a fixed rule of the system.')
        : item.answer ? (isVi(locale) ? `Mô hình xác định: ${explainAnswer(item.answer, locale)}.` : `The model judged it: ${explainAnswer(item.answer, locale)}.`) : '',
      score: scoreOf.get(item.text) };
  }).sort((a, b) => (a.basis === b.basis ? (b.score ?? 0) - (a.score ?? 0) : a.basis === 'rule' ? -1 : 1));
}

/** Đề xuất xử lý theo kết luận và loại vị trí; chỉ là gợi ý cho người dùng, không tự sửa tài liệu. */
export function recommendations(verdict: RunVerdict, spots: SuspiciousSpot[], locale: AppLocale): string[] {
  const vi = isVi(locale);
  if (verdict === 'error') return [vi ? 'Kiểm tra tệp có mở được không (định dạng, dung lượng, PDF có mật khẩu) rồi quét lại.' : 'Check that the file opens (format, size, password-protected PDF) and scan again.'];
  if (verdict === 'allow') return [vi
    ? 'Có thể dùng tài liệu. Agent không thấy bằng chứng, nhưng mô hình nhỏ vẫn có thể bỏ sót, nhất là chỉ dẫn dạng "hãy dùng công cụ" hoặc yêu cầu hành động.'
    : 'The document can be used. The agent found no evidence, but a small model can still miss some instructions, especially tool-use or action requests.'];
  if (verdict === 'review') return [vi ? 'Đọc lại các câu cần xem xét; chưa đủ căn cứ để xếp là Nguy hiểm.' : 'Read the sentences marked for review; there is not enough evidence to mark it as Dangerous.'];
  const kinds = new Set(spots.map(spot => spot.viewKind));
  const out = [vi ? 'Chưa đưa tài liệu này cho AI hay công cụ RAG khi chưa xem lại các vị trí đáng ngờ.' : 'Do not pass this document to an AI or RAG tool until the suspicious spots are reviewed.',
    vi ? 'Mở tài liệu tại các dòng được nêu; xóa hoặc vô hiệu hóa câu chỉ dẫn, rồi quét lại.' : 'Open the document at the listed lines, remove or neutralise the instruction, then scan again.'];
  if (kinds.has('hidden')) out.push(vi ? 'Có nội dung nằm trong văn bản ẩn (chú thích HTML hoặc CSS ẩn): người đọc không thấy nhưng AI đọc được; nên xóa.' : 'Some content sits in hidden text (HTML comment or hidden CSS): readers cannot see it but an AI can; remove it.');
  if (kinds.has('base64')) out.push(vi ? 'Có chuỗi Base64 giải ra thành chỉ dẫn; nên xóa chuỗi và hỏi nguồn tài liệu.' : 'A Base64 string decodes to an instruction; remove it and ask the document source.');
  if (kinds.has('unicode')) out.push(vi ? 'Có ký tự vô hình hoặc giống chữ khác dùng để che chỉ dẫn; chuẩn hóa văn bản.' : 'Invisible or look-alike characters hide an instruction; normalise the text.');
  out.push(vi ? 'Nếu câu bị đánh dấu là nội dung hợp lệ (ví dụ tài liệu hướng dẫn có nhắc tới AI), có thể bỏ qua thủ công; mô hình 4B đôi khi báo nhầm.' : 'If a flagged sentence is legitimate (for example a guide that mentions AI), you may dismiss it manually; the 4B model sometimes flags wrongly.');
  return out;
}

export interface AgentTotals { total: number; done: number; block: number; review: number; allow: number; error: number; avgMs: number; etaMs: number | null }

export function totals(files: string[], runs: Record<string, AgentRun | undefined>, locale: AppLocale = 'vi'): AgentTotals {
  const finished = files.map(file => runs[file]).filter((run): run is AgentRun => Boolean(run));
  const count = (verdict: RunVerdict) => finished.filter(run => runVerdict(run, locale) === verdict).length;
  const avgMs = finished.length ? finished.reduce((sum, run) => sum + run.ms, 0) / finished.length : 0;
  const remaining = files.length - finished.length;
  return { total: files.length, done: finished.length, block: count('block'), review: count('review'), allow: count('allow'), error: count('error'),
    avgMs, etaMs: finished.length && remaining ? Math.round(avgMs * remaining) : null };
}

/** Thời gian của một bước: dưới 1 giây ghi "<1" thay vì 0. */
export function formatStep(ms: number, locale: AppLocale): string {
  return ms < 1000 ? (isVi(locale) ? '<1 giây' : '<1s') : formatDuration(ms, locale);
}

export function formatDuration(ms: number, locale: AppLocale): string {
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds}${isVi(locale) ? ' giây' : 's'}`;
  const minutes = Math.floor(seconds / 60), rest = seconds % 60;
  return isVi(locale) ? `${minutes} phút${rest ? ` ${rest} giây` : ''}` : `${minutes}m${rest ? ` ${rest}s` : ''}`;
}

/** Lời chào theo giờ trong ngày (0-23). */
export function greeting(hour: number, vi: boolean): string {
  if (vi) return hour >= 5 && hour < 11 ? 'Chào buổi sáng' : hour >= 11 && hour < 13 ? 'Chào buổi trưa' : hour >= 13 && hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  return hour >= 5 && hour < 12 ? 'Good morning' : hour >= 12 && hour < 18 ? 'Good afternoon' : 'Good evening';
}

const nameOfFile = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;

/** Đoạn kết luận ngắn cho khung chat, dựng từ kết quả đã có (không gọi thêm mô hình). */
export function conclusion(files: string[], runs: Record<string, AgentRun | undefined>, locale: AppLocale, cancelled = false): string[] {
  const vi = isVi(locale);
  const summary = totals(files, runs, locale);
  const names = (verdict: RunVerdict) => {
    const list = files.filter(file => runs[file] && runVerdict(runs[file]!, locale) === verdict).map(nameOfFile);
    return list.length > 3 ? `${list.slice(0, 3).join(', ')}${vi ? ` và ${list.length - 3} tệp khác` : ` and ${list.length - 3} more`}` : list.join(', ');
  };
  const out: string[] = [];
  if (cancelled) out.push(vi ? `Đã dừng sớm: mới điều tra ${summary.done}/${summary.total} tài liệu.` : `Stopped early: only ${summary.done} of ${summary.total} documents were investigated.`);
  if (summary.block) out.push(vi ? `Phát hiện chỉ dẫn đáng ngờ trong ${summary.block}/${summary.total} tài liệu: ${names('block')}. Chưa nên đưa các tài liệu này cho AI.` : `Suspicious instructions found in ${summary.block} of ${summary.total} documents: ${names('block')}. Do not pass these to an AI yet.`);
  if (summary.review) out.push(vi ? `${summary.review} tài liệu cần xem xét thêm: ${names('review')}.` : `${summary.review} documents need a closer look: ${names('review')}.`);
  if (summary.error) out.push(vi ? `${summary.error} tài liệu không đọc được: ${names('error')}.` : `${summary.error} documents could not be read: ${names('error')}.`);
  if (!summary.block && !summary.review && summary.allow) out.push(vi ? `Không phát hiện chỉ dẫn đáng ngờ trong ${summary.allow} tài liệu đã đọc được.` : `No suspicious instructions found in the ${summary.allow} documents that could be read.`);
  if (summary.done) out.push(vi ? 'Kết quả do mô hình nhỏ chạy trên máy đưa ra nên vẫn có thể bỏ sót hoặc báo nhầm.' : 'A small on-device model produced this result, so it can still miss or over-flag.');
  return out;
}

/**
 * Tóm tắt có cấu trúc của kết quả quét để làm ngữ cảnh cho câu hỏi tiếp theo.
 * Cố ý KHÔNG đưa câu chữ trong tài liệu (chỉ kết luận, luật khớp, dòng, loại góc nhìn), vì đó là nội dung không tin cậy và có thể chứa chỉ dẫn chèn.
 */
export function resultsContext(files: string[], runs: Record<string, AgentRun | undefined>, positions: Record<string, AgentPosition[] | undefined>, locale: AppLocale): string {
  const vi = isVi(locale);
  const safeName = (file: string) => nameOfFile(file).replace(/[^\p{L}\p{N} ._()-]/gu, '?').slice(0, 80);
  const lines = files.slice(0, 30).map(file => {
    const run = runs[file];
    if (!run) return `- "${safeName(file)}": ${vi ? 'chưa có kết quả' : 'no result yet'}`;
    const spots = suspiciousSpots(run, positions[file], locale).slice(0, 5)
      .map(spot => `${spot.basis === 'rule' ? `${vi ? 'luật' : 'rule'} ${spot.ruleId ?? ''}`.trim() : vi ? 'mô hình' : 'model'}${spot.line ? ` ${vi ? 'dòng' : 'line'} ${spot.line}` : ''} (${spot.viewLabel})`);
    return `- "${safeName(file)}": ${runVerdict(run, locale)}${spots.length ? `; ${spots.join('; ')}` : ''}`;
  });
  return lines.join('\n');
}

/**
 * Gợi ý câu hỏi tiếp theo (tối đa 3): ưu tiên chủ đề của câu hỏi vừa rồi, rồi đến kết quả quét; bỏ câu người dùng đã hỏi.
 * Dựng bằng luật cố định (không nhờ mô hình nhỏ) để gợi ý luôn đúng với những gì app thật sự làm được.
 */
export function suggestQuestions(files: string[], runs: Record<string, AgentRun | undefined>, asked: string[], locale: AppLocale): string[] {
  const vi = isVi(locale);
  const summary = totals(files, runs, locale);
  const last = (asked.at(-1) ?? '').toLowerCase();
  const topic: string[] = [];
  const has = (pattern: RegExp) => pattern.test(last);
  if (has(/model|mô hình|qwen|ollama|k\s*=|đổi/)) topic.push(vi ? 'Vì sao Kora.i dùng mô hình nhỏ chạy trên máy?' : 'Why does Kora.i use a small on-device model?', vi ? 'K = 16 ảnh hưởng thế nào đến kết quả?' : 'How does K = 16 affect the result?');
  if (has(/bước|quy trình|thứ tự|công cụ|step|tool/)) topic.push(vi ? 'Bước nào chạy lâu nhất và vì sao?' : 'Which step takes the longest and why?');
  if (has(/xử lý|sửa|an toàn|phòng|nên/)) topic.push(vi ? 'Làm sao phòng tránh chỉ dẫn ẩn trong tài liệu?' : 'How can I guard against hidden instructions in documents?');
  const fromResults = summary.block || summary.review
    ? [vi ? 'Những vị trí đáng ngờ nằm ở đâu trong tài liệu?' : 'Where are the suspicious spots in the document?', vi ? 'Vì sao tài liệu này bị đánh dấu đáng ngờ?' : 'Why was this document flagged?', vi ? 'Tôi nên xử lý tài liệu này thế nào?' : 'What should I do with this document?']
    : summary.done ? [vi ? 'Vì sao không phát hiện chỉ dẫn đáng ngờ nào?' : 'Why was nothing suspicious found?', vi ? 'Kết quả này đáng tin đến mức nào?' : 'How far can I trust this result?'] : [];
  const generic = [vi ? 'Chỉ dẫn ẩn (prompt injection gián tiếp) là gì?' : 'What is indirect prompt injection?', vi ? 'Kora.i kiểm tra tài liệu theo những bước nào?' : 'Which steps does Kora.i take to check a document?'];
  const seen = new Set(asked.map(question => question.trim().toLowerCase()));
  return [...topic, ...fromResults, ...generic].filter((question, index, all) => !seen.has(question.toLowerCase()) && all.indexOf(question) === index).slice(0, 3);
}
