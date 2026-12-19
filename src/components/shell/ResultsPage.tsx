import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { PIPELINE_ORDER, formatDuration, runVerdict, totals, type RunVerdict } from '../../ai/agents/agentView';
import { CHAT_CONTEXT_TOKENS } from '../../ai/agents/askQuestion';
import { type Round, allRounds, docEvents, docName, docTokenCount, formatClock, formatMs, readTimes, roundSummary, stepRows, toolStats } from '../../ai/agents/resultsView';
import { EMPTY_SESSION, RECENT, useAgent, type AgentFileState } from '../../store/useAgent';
import { useProjects } from '../../store/useProjects';
import { useStore } from '../../store/useStore';
import type { AppLocale } from '../../i18n/locale';
import { ICONS, Icon } from './icons';
import { ResultsChat } from './ResultsChat';
import { Typewriter } from './Typewriter';
import { Evidence } from './ResultsEvidence';

type Kind = RunVerdict | 'pending' | 'running';
const VERDICT_TEXT: Record<Kind, [string, string]> = {
  block: ['Nguy hiểm', 'Dangerous'], review: ['Nghi vấn', 'Suspicious'], allow: ['An toàn', 'Safe'], error: ['Không xác định', 'Unknown'], pending: ['Đang chờ', 'Queued'], running: ['Đang quét', 'Scanning'],
};
const PALETTE = ['#ee6c3f', '#f59e78', '#a8441f', '#9a9a9a', '#f6c9b5', '#666666']; // sắc cam và xám theo màu dự án
const fmtNumber = (value: number, locale: AppLocale) => value.toLocaleString(locale === 'vi' ? 'vi-VN' : 'en-US');

const CHEVRON_LEFT = 'M15 6l-6 6 6 6', CHEVRON_RIGHT = 'M9 6l6 6-6 6';

function Card({ area, className = '', label, children }: { area: string; className?: string; label: string; children: React.ReactNode }) {
  return <section className={`rs-card rs-${area} ${className}`} style={{ gridArea: area }} aria-label={label}>{children}</section>;
}

type Tip = { key: string; x: number; y: number; color: string; title: string; detail: string };
/** Hộp nhỏ đi theo chuột trên các cung của một vòng tròn (đặt trong thẻ chứa vòng). */
function useArcTip() {
  const [tip, setTip] = useState<Tip | null>(null);
  const bind = (key: string, color: string, title: string, detail: string) => ({
    onPointerMove: (event: ReactPointerEvent<SVGCircleElement>) => {
      const box = event.currentTarget.closest('.rs-card')!.getBoundingClientRect();
      setTip({ key, color, title, detail, x: Math.max(8, Math.min(box.width - 190, event.clientX - box.left + 14)), y: Math.max(8, event.clientY - box.top - 52) });
    },
    onPointerLeave: () => setTip(null),
    'data-on': tip?.key === key || undefined,
  });
  const box = tip && <div className="tk-hop" style={{ left: tip.x, top: tip.y }}><b><i style={{ background: tip.color }} />{tip.title}</b><small>{tip.detail}</small></div>;
  return { bind, box, active: Boolean(tip) };
}
const percent = (value: number) => `${(value * 100).toFixed(1)}%`;

const KIND_COLOR: Record<string, string> = { block: 'var(--rs-block)', review: 'var(--rs-review)', allow: 'var(--rs-allow)', error: 'var(--rs-error)' };
function Ring({ done, total, fraction, parts, locale }: { done: number; total: number; fraction: number; parts: Array<[string, number, string]>; locale: AppLocale }) {
  const reduced = useReducedMotion(), { bind, box, active } = useArcTip();
  const radius = 40, circumference = 2 * Math.PI * radius, finished = total > 0 && done === total;
  const shown = parts.filter(([, count]) => count > 0), gap = shown.length > 1 ? 2.2 : 0;
  let used = 0;
  return <><div className="rs-ring" role="img" aria-label={`${done}/${total}`}>
    <svg viewBox="0 0 100 100" data-hover={active || undefined}><circle className="rs-track" cx="50" cy="50" r={radius} />
      {!finished ? <motion.circle className="rs-fill" cx="50" cy="50" r={radius} strokeDasharray={circumference} initial={false} animate={{ strokeDashoffset: circumference * (1 - fraction) }}
        transition={reduced ? { duration: 0 } : { duration: 0.9, ease: 'easeOut' }} />
        : shown.map(([kind, count, label]) => { const length = count / total * circumference, from = used; used += length;
          return <circle key={kind} className="kq" cx="50" cy="50" r={radius} stroke={KIND_COLOR[kind]} strokeDasharray={`${Math.max(0, length - gap)} ${circumference - length + gap}`} strokeDashoffset={-from}
            {...bind(kind, KIND_COLOR[kind], label, `${count} ${locale === 'vi' ? 'tài liệu' : count === 1 ? 'document' : 'documents'} - ${percent(count / total)}`)} />; })}</svg>
    <div className="rs-ring-label"><b>{done}/{total}</b></div>
  </div>{box}</>;
}

export function ResultsPage({ roundIndex }: { roundIndex?: number }) {
  const locale = useStore(state => state.locale);
  const vi = locale === 'vi';
  const projectId = useProjects(state => state.activeId) ?? RECENT;
  const session = useAgent(state => state.sessions[projectId]) ?? EMPTY_SESSION;
  const rounds = allRounds(session);
  const round = rounds.find(item => item.index === roundIndex) ?? rounds[rounds.length - 1];
  const { files } = round, { byFile } = session;
  const finished = !round.running && files.length > 0;

  if (!files.length && !session.running) {
    const steps = [[ICONS.file, vi ? 'Đọc tài liệu' : 'Read'], [ICONS.eye, vi ? 'Tìm văn bản ẩn' : 'Find hidden text'], [ICONS.list, vi ? 'Đối chiếu luật' : 'Check rules'], [ICONS.cpu, vi ? 'Hỏi mô hình' : 'Ask the model']];
    return <section className="rs-hero" aria-label={vi ? 'Chưa có kết quả quét' : 'No results yet'}>
      <img className="shell-logo shell-logo-dark" src="./logo-dark.png" alt="" aria-hidden="true" />
      <img className="shell-logo shell-logo-light" src="./logo-light.png" alt="" aria-hidden="true" />
      <h2 aria-label={vi ? 'Chưa có kết quả quét' : 'No scan results yet'}><Typewriter key={locale} phrases={vi
        ? ['Chưa có kết quả quét', 'Bắt đầu quét tài liệu ngay', 'Tài liệu ở lại trên máy bạn', 'Xem bằng chứng từng câu']
        : ['No scan results yet', 'Start scanning your documents', 'Your files stay on your computer', 'See the evidence sentence by sentence']} /></h2>
      <p>{vi ? 'Quét một tài liệu để xem kết luận và bằng chứng tại đây.' : 'Scan a document to see the verdict and evidence here.'}</p>
      <ul>{steps.map(([d, label]) => <li key={label}><Icon d={d} size={22} />{label}</li>)}</ul>
      {session.error && <div className="error-bar" role="alert">{session.error}</div>}
    </section>;
  }

  return <div className="rs">
    <Overview round={round} byFile={byFile} locale={locale} />
    <Tools files={files} byFile={byFile} locale={locale} />
    <Steps files={files} byFile={byFile} locale={locale} finished={finished} />
    <Tokens files={files} byFile={byFile} locale={locale} />
    <Evidence key={projectId} files={files} byFile={byFile} locale={locale} />
    <ResultsChat key={`chat-${projectId}`} projectId={projectId} session={session} locale={locale} />
    <Config round={round} locale={locale} />
    <Activity files={files} byFile={byFile} startedAt={round.startedAt} finishedAt={round.finishedAt} locale={locale} focus={session.focus} />
    {session.error && <div className="error-bar rs-error" role="alert">{session.error}</div>}
  </div>;
}

type Common = { files: string[]; byFile: Record<string, AgentFileState>; locale: AppLocale };

function Overview({ round, byFile, locale }: { round: Round; byFile: Record<string, AgentFileState>; locale: AppLocale }) {
  const vi = locale === 'vi', { files } = round;
  const runs = Object.fromEntries(files.map(file => [file, byFile[file]?.run]));
  const summary = totals(files, runs, locale);
  const status = round.running ? (vi ? 'Đang quét' : 'Scanning') : round.cancelled ? (vi ? 'Đã dừng' : 'Stopped') : (vi ? 'Đã quét xong' : 'Finished');
  const pending = summary.total - summary.done;
  // Vòng đầy dần theo từng bước đang chạy: tài liệu xong tính 1, tài liệu đang chạy tính theo số bước đã qua (tối đa 90% đến khi có kết luận).
  const fraction = files.length ? files.reduce((sum, file) => sum + (byFile[file]?.run ? 1 : Math.min(0.9, (byFile[file]?.steps.length ?? 0) / (PIPELINE_ORDER.length + 1))), 0) / files.length : 0;
  const parts: Array<[string, number, string]> = [['block', summary.block, VERDICT_TEXT.block[vi ? 0 : 1]], ['review', summary.review, VERDICT_TEXT.review[vi ? 0 : 1]],
    ['allow', summary.allow, VERDICT_TEXT.allow[vi ? 0 : 1]], ['error', summary.error, VERDICT_TEXT.error[vi ? 0 : 1]]];
  return <Card area="box1" label={vi ? 'Tổng quan lượt quét' : 'Scan overview'}>
    <Ring done={summary.done} total={summary.total} fraction={fraction} parts={parts} locale={locale} />
    <div className="rs-info">
      <div className="rs-head"><strong>{vi ? 'Lượt' : 'Round'} {round.index} · {status}</strong>{summary.done > 0 && <span>{formatDuration(summary.avgMs, locale)}/{vi ? 'tài liệu' : 'doc'}</span>}</div>
      <div className="rs-dist" aria-hidden="true">{parts.filter(([, count]) => count > 0).map(([kind, count]) => <i key={kind} className={`c-${kind}`} style={{ flexGrow: count }} />)}
        {pending > 0 && <i className="c-empty" style={{ flexGrow: pending }} />}</div>
      <ul className="rs-legend">{parts.map(([kind, count, label]) => <li key={kind} className={`l-${kind}`}>{label} <b>{count}</b></li>)}</ul>
      <p className="rs-result">{roundSummary(files, byFile, locale, round.running)}</p>
    </div>
  </Card>;
}

function Tools({ files, byFile, locale }: Common) {
  const vi = locale === 'vi';
  const stats = useMemo(() => toolStats(files, byFile), [files, byFile]);
  const maxMs = Math.max(1, ...stats.map(stat => stat.ms)), calls = stats.reduce((sum, stat) => sum + stat.calls, 0), used = stats.filter(stat => stat.calls).length;
  return <Card area="tools" label={vi ? 'Công cụ đã chạy' : 'Tools run'}>
    <h3>{vi ? 'Công cụ đã chạy' : 'Tools run'}</h3>
    <ul className="rs-tiles">{stats.map(stat => <li key={stat.id} className={`rs-tile ${stat.calls ? '' : 'off'}`}>
      <div className="th"><code title={stat.id}>{stat.id}</code>
        <em title={stat.tokens === null ? (vi ? 'Chưa ghi số token cho luồng Agent' : 'Token usage is not recorded for the Agent flow yet') : undefined}>{stat.tokens === null ? '—' : formatTokens(stat.tokens, locale)} tokens</em></div>
      <strong><small>×</small>{stat.calls}</strong>
      <div><span className="tm">{stat.calls ? formatMs(stat.ms, locale) : (vi ? 'không chạy' : 'not run')}</span>
        <div className="fillbar"><i style={{ width: stat.calls ? `${Math.max(2, Math.round(stat.ms / maxMs * 100))}%` : 0 }} /></div></div>
    </li>)}</ul>
    <p className="rs-sum">{vi ? `${calls} lần gọi, ${used}/${PIPELINE_ORDER.length} công cụ` : `${calls} calls, ${used}/${PIPELINE_ORDER.length} tools`}</p>
  </Card>;
}

const formatTokens = (value: number, locale: AppLocale) => (value >= 1000 ? `${(value / 1000).toFixed(1).replace('.', locale === 'vi' ? ',' : '.')}K` : String(value));

function Steps({ files, byFile, locale, finished }: Common & { finished: boolean }) {
  const vi = locale === 'vi';
  const rows = useMemo(() => stepRows(files, byFile, locale, finished), [files, byFile, locale, finished]);
  const reached = rows.reduce((last, row, index) => (row.done ? index + 1 : last), 0), prev = useRef<number | null>(null);
  const before = prev.current ?? reached; // lần hiện đầu tiên: hiện thẳng trạng thái hiện có, chỉ bước mới sau đó mới chảy
  useEffect(() => { prev.current = reached; }, [reached]);
  return <Card area="steps" label={vi ? 'Các bước xử lý' : 'Processing steps'}>
    <div className="rs-sh"><h3>{vi ? 'Các bước xử lý' : 'Processing steps'}</h3><span>{files.length} {vi ? 'tài liệu' : files.length === 1 ? 'document' : 'documents'}</span></div>
    <ol className="rs-steplist">{rows.map((row, index) => {
      // Đường nối chảy xanh từ trên xuống: bước đã đi qua (kể cả bước bị bỏ qua) thành xanh; bước mới nối tiếp nhau theo thứ tự.
      const passed = index < reached, fresh = index - before, running = !finished && reached < rows.length && index === reached - 1;
      const style = { '--dd': `${passed && fresh >= 0 ? (index === 0 ? 0 : (fresh + 1) * STEP_S) : 0}s`, '--fd': `${index + 1 < reached && index + 1 - before >= 0 ? (index + 1 - before) * STEP_S : 0}s`, '--gd': `${running && reached > before ? (reached - before) * STEP_S : 0}s` } as React.CSSProperties;
      return <li key={row.id} className={`st ${row.done ? 'done' : passed ? 'pass' : 'wait'} ${index + 1 < reached ? 'link' : running ? 'going' : ''}`} style={style}>
        <span className="mk" aria-hidden="true">{row.done ? '✓' : '–'}</span>
        <div className="nm"><b>{row.label}{row.code && <code>{row.code}</code>}</b><small title={row.note}>{row.progress ? (vi ? `Đang hỏi: ${row.progress.done}/${row.progress.total} câu` : `Asking: ${row.progress.done}/${row.progress.total}`) : row.note}</small>
          {row.progress && row.progress.total > 0 && <span className="rs-bar" role="progressbar" aria-valuemin={0} aria-valuemax={row.progress.total} aria-valuenow={row.progress.done}><i style={{ width: `${Math.round(100 * row.progress.done / row.progress.total)}%` }} /></span>}</div>
        <div className="ct"><b>{row.count}/{row.total}</b><small>{row.ms === null ? (row.done || row.id === 'read' || row.id === 'conclude' ? '' : (vi ? 'bỏ qua' : 'skipped')) : formatMs(row.ms, locale)}</small></div>
      </li>;
    })}</ol>
  </Card>;
}

const STEP_S = 3; // giây cho mỗi đoạn đường nối chảy qua một bước
const PER_PAGE = 5;
function Tokens({ files, byFile, locale }: Common) {
  const vi = locale === 'vi', circumference = 2 * Math.PI * 40;
  const [page, setPage] = useState(0), { bind, box, active } = useArcTip();
  const entries = files.map(file => ({ file, tokens: docTokenCount(byFile[file]) })), known = entries.some(entry => entry.tokens !== undefined);
  const sorted = [...entries].sort((a, b) => (b.tokens ?? 0) - (a.tokens ?? 0));
  const total = sorted.reduce((sum, entry) => sum + (entry.tokens ?? 0), 0), pages = Math.max(1, Math.ceil(sorted.length / PER_PAGE)), at = Math.min(page, pages - 1);
  let used = 0;
  const arcs = sorted.filter(entry => (entry.tokens ?? 0) > 0).map((entry, index) => { const length = (entry.tokens! / total) * circumference, arc = { ...entry, length, from: used, color: PALETTE[index % PALETTE.length] }; used += length; return arc; });
  const gap = arcs.length > 1 ? 2.2 : 0; // chừa khe giữa các cung; một cung duy nhất thì vòng liền
  return <Card area="tok" label={vi ? 'Tokens đã dùng' : 'Tokens used'}>
    <div className="rs-sh"><h3>{vi ? 'Tokens đã dùng' : 'Tokens used'}</h3><span>{files.length} {vi ? 'tài liệu' : files.length === 1 ? 'document' : 'documents'}</span></div>
    <div className="rs-donut-wrap"><div className="rs-donut" role="img" aria-label={known ? `${formatTokens(total, locale)} tokens` : (vi ? 'Chưa có số token' : 'No token data')}>
      <svg viewBox="0 0 100 100" data-hover={active || undefined}><circle className="rs-track" cx="50" cy="50" r="40" />{arcs.map(arc => <circle key={arc.file} className="kq" cx="50" cy="50" r="40" stroke={arc.color}
        strokeDasharray={`${Math.max(0, arc.length - gap)} ${circumference - arc.length + gap}`} strokeDashoffset={-arc.from}
        {...bind(arc.file, arc.color, docName(arc.file), `${fmtNumber(arc.tokens!, locale)} tokens - ${percent(arc.tokens! / total)}`)} />)}</svg>
      <div className="ctr"><b>{known ? formatTokens(total, locale) : '—'}</b><span>tokens</span></div></div></div>
    {known ? <ul className="rs-tok-legend">{sorted.slice(at * PER_PAGE, at * PER_PAGE + PER_PAGE).map(entry => {
      const color = arcs.find(arc => arc.file === entry.file)?.color;
      return <li key={entry.file} className={entry.tokens ? '' : 'z'} style={{ '--c': color } as React.CSSProperties}><span className="nm" title={docName(entry.file)}>{docName(entry.file)}</span>
        <span className="n">{fmtNumber(entry.tokens ?? 0, locale)}</span><b>{total ? `${((entry.tokens ?? 0) / total * 100).toFixed(1)}%` : '0.0%'}</b></li>;
    })}</ul> : <p className="rs-note">{vi ? 'Luồng Agent chưa ghi số token cho từng tài liệu.' : 'The Agent flow does not record tokens per document yet.'}</p>}
    {known && pages > 1 && <div className="rs-pager"><button type="button" disabled={at === 0} onClick={() => setPage(at - 1)} aria-label={vi ? 'Trang trước' : 'Previous page'}><Icon d={CHEVRON_LEFT} size={14} /></button>
      <span>{at + 1} / {pages}</span><button type="button" disabled={at >= pages - 1} onClick={() => setPage(at + 1)} aria-label={vi ? 'Trang sau' : 'Next page'}><Icon d={CHEVRON_RIGHT} size={14} /></button></div>}
    {box}
  </Card>;
}

function Config({ round, locale }: { round: Round; locale: AppLocale }) {
  const vi = locale === 'vi';
  // shortcut: tên model và K ghi cứng như dòng chân thanh bên; chuyển sang đọc từ cấu hình lượt khi agent ghi lại thiết lập từng lượt.
  const rows: Array<[string, string]> = [[vi ? 'Mô hình' : 'Model', 'Qwen3-4B'], [vi ? 'Chế độ' : 'Mode', 'Agent ReAct, K = 16'], [vi ? 'Ngữ cảnh' : 'Context', `${fmtNumber(CHAT_CONTEXT_TOKENS, locale)} tokens`],
    [vi ? 'Bắt đầu' : 'Started', formatClock(round.startedAt)], [vi ? 'Kết thúc' : 'Finished', round.finishedAt ? formatClock(round.finishedAt) : '-'],
    [vi ? 'Thời gian' : 'Duration', round.startedAt && round.finishedAt ? formatDuration(round.finishedAt - round.startedAt, locale) : '-']];
  return <Card area="cfg" label={vi ? 'Cấu hình của lượt' : 'Round settings'}>
    <h3>{vi ? 'Cấu hình của lượt' : 'Round settings'}</h3>
    <dl>{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd title={value}>{value}</dd></div>)}</dl>
  </Card>;
}

function Activity({ files, byFile, startedAt, finishedAt, locale, focus }: Common & { startedAt: number | null; finishedAt: number | null; focus: string | null }) {
  const vi = locale === 'vi';
  const [selected, setSelected] = useState<string | null>(null);
  useEffect(() => { if (focus) setSelected(focus); }, [focus]);
  const reads = useMemo(() => readTimes(files, byFile, startedAt), [files, byFile, startedAt]);
  const events = useMemo(() => files.map((file, index) => docEvents(file, byFile[file], reads[index], locale)), [files, byFile, reads, locale]);
  const count = events.reduce((sum, list) => sum + list.length, 0);
  const current = selected && files.includes(selected) ? selected : files.find(file => byFile[file]?.run && runVerdict(byFile[file].run!, locale) === 'block') ?? files[0];
  const list = events[files.indexOf(current)] ?? [], end = list.find(event => event.conclusion), steps = list.filter(event => !event.conclusion);
  const longest = Math.max(1, ...steps.map(event => event.ms ?? 0));
  const verdictOf = (file: string): Kind => { const state = byFile[file]; return state?.run ? runVerdict(state.run, locale) : state?.steps.length ? 'running' : 'pending'; };
  return <Card area="act" label={vi ? 'Hoạt động của lượt quét' : 'Scan activity'}>
    <div className="hd-dau"><h3>{vi ? 'Hoạt động' : 'Activity'}</h3>
      <span>{count} {vi ? 'sự kiện' : 'events'}{startedAt && finishedAt ? ` - ${formatDuration(finishedAt - startedAt, locale)}` : ''}</span></div>
    <div className="hd">
      <ul className="hd-ds">{files.map(file => { const verdict = verdictOf(file), run = byFile[file]?.run;
        return <li key={file}><button type="button" className={`v-${verdict}`} aria-current={file === current} title={file} onClick={() => setSelected(file)}>
          <b>{docName(file)}</b><small>{run ? formatDuration(run.ms, locale) : ''}</small><em>{VERDICT_TEXT[verdict][vi ? 0 : 1]}</em></button></li>; })}</ul>
      <div className="hd-ct">
        {end && <div className={`hd-kl v-${verdictOf(current)}`}><b>{end.tool}</b><span>{end.text}</span></div>}
        <ol>{steps.map(event => <li key={event.key} className={`lv-${event.level}`}>
          <time>{formatClock(event.at)}</time><code>{event.tool}</code><p>{event.text}</p>
          <div className="hd-tg"><span>{event.ms === null ? '-' : formatMs(event.ms, locale)}</span><i style={{ width: `${Math.max(3, Math.round((event.ms ?? 0) / longest * 100))}%` }} /></div></li>)}
          {!list.length && <li className="hd-rong">{vi ? 'Chưa có sự kiện nào.' : 'No events yet.'}</li>}</ol>
      </div>
    </div>
  </Card>;
}
