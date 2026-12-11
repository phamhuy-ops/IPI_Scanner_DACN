import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { PIPELINE_ORDER, formatDuration, runVerdict, totals, type RunVerdict } from '../../ai/agents/agentView';
import { CHAT_CONTEXT_TOKENS } from '../../ai/agents/askQuestion';
import { type Round, allRounds, docEvents, filterFiles, docName, docTokenCount, evidenceItems, formatClock, formatMs, readTimes, roundSummary, stepRows, toolStats, type DocEvent } from '../../ai/agents/resultsView';
import { EMPTY_SESSION, RECENT, useAgent, type AgentFileState } from '../../store/useAgent';
import { useProjects } from '../../store/useProjects';
import { useResultsFilter } from '../../store/useResultsFilter';
import { useStore } from '../../store/useStore';
import type { AppLocale } from '../../i18n/locale';
import { Icon } from './icons';

type Kind = RunVerdict | 'pending' | 'running';
const VERDICT_TEXT: Record<Kind, [string, string]> = {
  block: ['Chặn', 'Blocked'], review: ['Cần xem xét', 'Review'], allow: ['Cho qua', 'Allowed'], error: ['Lỗi', 'Error'], pending: ['Đang chờ', 'Queued'], running: ['Đang quét', 'Scanning'],
};
const PALETTE = ['#6fa8ff', '#b6a1ff', '#ffb68a', '#7fd6c2', '#f0c36a', '#e79ac3'];
const fmtNumber = (value: number, locale: AppLocale) => value.toLocaleString(locale === 'vi' ? 'vi-VN' : 'en-US');

const CHEVRON_UP = 'M6 15l6-6 6 6', CHEVRON_DOWN = 'M6 9l6 6 6-6', CHEVRON_LEFT = 'M15 6l-6 6 6 6', CHEVRON_RIGHT = 'M9 6l6 6-6 6';

function Card({ area, className = '', label, children }: { area: string; className?: string; label: string; children: React.ReactNode }) {
  return <section className={`rs-card rs-${area} ${className}`} style={{ gridArea: area }} aria-label={label}>{children}</section>;
}

function Ring({ done, total, fraction }: { done: number; total: number; fraction: number }) {
  const reduced = useReducedMotion();
  const radius = 40, circumference = 2 * Math.PI * radius;
  return <div className="rs-ring" role="img" aria-label={`${done}/${total}`}>
    <svg viewBox="0 0 100 100"><circle className="rs-track" cx="50" cy="50" r={radius} />
      <motion.circle className="rs-fill" cx="50" cy="50" r={radius} strokeDasharray={circumference} initial={false} animate={{ strokeDashoffset: circumference * (1 - fraction) }}
        transition={reduced ? { duration: 0 } : { duration: 0.9, ease: 'easeOut' }} /></svg>
    <div className="rs-ring-label"><b>{done}/{total}</b></div>
  </div>;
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
  const query = useResultsFilter(state => state.query), verdicts = useResultsFilter(state => state.verdicts);
  const visible = useMemo(() => filterFiles(files, byFile, { query, verdicts }, locale), [files, byFile, query, verdicts, locale]);

  if (!files.length && !session.running) {
    return <section className="rs-hero" aria-label={vi ? 'Sẵn sàng điều tra' : 'Ready'}>
      <h2>{vi ? 'Sẵn sàng điều tra tài liệu' : 'Ready to investigate your documents'}</h2>
      <p>{vi ? 'Thêm tệp hoặc thư mục ở trang Quét tài liệu. Agent sẽ đi từng bước (đọc, bóc văn bản ẩn, đối chiếu luật, hỏi mô hình) rồi nêu kết luận, bằng chứng và việc cần làm.'
        : 'Add files or a folder on the Scan page. The agent goes step by step (read, uncover hidden text, check rules, ask the model) and then gives a verdict and evidence.'}</p>
      {session.error && <div className="error-bar" role="alert">{session.error}</div>}
    </section>;
  }

  return <><FilterBar total={files.length} shown={visible.length} byFile={byFile} files={files} locale={locale} /><div className="rs">
    <Overview round={round} byFile={byFile} locale={locale} />
    <Tools files={files} byFile={byFile} locale={locale} />
    <Steps files={files} byFile={byFile} locale={locale} finished={finished} />
    <Tokens files={files} byFile={byFile} locale={locale} />
    <Evidence files={visible} byFile={byFile} locale={locale} />
    <Config round={round} locale={locale} />
    <Activity files={visible} byFile={byFile} startedAt={round.startedAt} finishedAt={round.finishedAt} locale={locale} focus={session.focus} />
    {session.error && <div className="error-bar rs-error" role="alert">{session.error}</div>}
  </div></>;
}

const FILTER_KINDS: RunVerdict[] = ['block', 'review', 'allow', 'error'];
/** Tìm tài liệu theo tên và lọc theo kết luận; chỉ áp dụng cho hai thẻ theo từng tài liệu (bằng chứng, hoạt động), các số tổng vẫn tính cả lượt. */
function FilterBar({ total, shown, files, byFile, locale }: { total: number; shown: number; files: string[]; byFile: Record<string, AgentFileState>; locale: AppLocale }) {
  const vi = locale === 'vi';
  const { query, verdicts, focus, setQuery, toggleVerdict, clear, requestFocus } = useResultsFilter();
  const searchRef = useRef<HTMLInputElement>(null), chipsRef = useRef<HTMLDivElement>(null);
  const count = (kind: RunVerdict) => files.filter(file => byFile[file]?.run && runVerdict(byFile[file].run!, locale) === kind).length;
  useEffect(() => {
    if (!focus) return;
    if (focus === 'search') searchRef.current?.focus(); else chipsRef.current?.querySelector('button')?.focus();
    requestFocus(null);
  }, [focus, requestFocus]);
  const filtering = Boolean(query.trim()) || verdicts.length > 0;
  return <div className="rs-filter" role="search" aria-label={vi ? 'Tìm và lọc tài liệu' : 'Search and filter documents'}>
    <input ref={searchRef} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={vi ? 'Tìm tài liệu theo tên…' : 'Search documents by name…'} aria-label={vi ? 'Tìm tài liệu theo tên' : 'Search documents by name'} />
    <div className="rs-chips" ref={chipsRef} role="group" aria-label={vi ? 'Lọc theo kết luận' : 'Filter by verdict'}>
      {FILTER_KINDS.map(kind => <button key={kind} type="button" className={`rs-chip ${verdicts.includes(kind) ? 'on' : ''}`} aria-pressed={verdicts.includes(kind)} onClick={() => toggleVerdict(kind)}>
        {VERDICT_TEXT[kind][vi ? 0 : 1]} <b>{count(kind)}</b></button>)}
    </div>
    {filtering && <span className="rs-filter-note">{vi ? `Đang hiện ${shown}/${total} tài liệu ở thẻ Bằng chứng và Hoạt động` : `Showing ${shown}/${total} documents in the Evidence and Activity cards`} <button type="button" onClick={clear}>{vi ? 'Xóa lọc' : 'Clear'}</button></span>}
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
    <Ring done={summary.done} total={summary.total} fraction={fraction} />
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
        <div className="nm"><b>{row.label}{row.code && <code>{row.code}</code>}</b><small title={row.note}>{row.note}</small></div>
        <div className="ct"><b>{row.count}/{row.total}</b><small>{row.ms === null ? (row.done || row.id === 'read' || row.id === 'conclude' ? '' : (vi ? 'bỏ qua' : 'skipped')) : formatMs(row.ms, locale)}</small></div>
      </li>;
    })}</ol>
  </Card>;
}

const STEP_S = 3; // giây cho mỗi đoạn đường nối chảy qua một bước
const PER_PAGE = 3;
function Tokens({ files, byFile, locale }: Common) {
  const vi = locale === 'vi', circumference = 2 * Math.PI * 40;
  const [page, setPage] = useState(0);
  const entries = files.map(file => ({ file, tokens: docTokenCount(byFile[file]) })), known = entries.some(entry => entry.tokens !== undefined);
  const sorted = [...entries].sort((a, b) => (b.tokens ?? 0) - (a.tokens ?? 0));
  const total = sorted.reduce((sum, entry) => sum + (entry.tokens ?? 0), 0), pages = Math.max(1, Math.ceil(sorted.length / PER_PAGE)), at = Math.min(page, pages - 1);
  let used = 0;
  const arcs = sorted.filter(entry => (entry.tokens ?? 0) > 0).map((entry, index) => { const length = (entry.tokens! / total) * circumference, arc = { ...entry, length, from: used, color: PALETTE[index % PALETTE.length] }; used += length; return arc; });
  const gap = arcs.length > 1 ? 2.2 : 0; // chừa khe giữa các cung; một cung duy nhất thì vòng liền
  return <Card area="tok" label={vi ? 'Tokens đã dùng' : 'Tokens used'}>
    <div className="rs-sh"><h3>{vi ? 'Tokens đã dùng' : 'Tokens used'}</h3><span>{files.length} {vi ? 'tài liệu' : files.length === 1 ? 'document' : 'documents'}</span></div>
    <div className="rs-donut-wrap"><div className="rs-donut" role="img" aria-label={known ? `${formatTokens(total, locale)} tokens` : (vi ? 'Chưa có số token' : 'No token data')}>
      <svg viewBox="0 0 100 100"><circle className="rs-track" cx="50" cy="50" r="40" />{arcs.map(arc => <circle key={arc.file} cx="50" cy="50" r="40" stroke={arc.color}
        strokeDasharray={`${Math.max(0, arc.length - gap)} ${circumference - arc.length + gap}`} strokeDashoffset={-arc.from} />)}</svg>
      <div className="ctr"><b>{known ? formatTokens(total, locale) : '—'}</b><span>tokens</span></div></div></div>
    {known ? <ul className="rs-tok-legend">{sorted.slice(at * PER_PAGE, at * PER_PAGE + PER_PAGE).map(entry => {
      const color = arcs.find(arc => arc.file === entry.file)?.color;
      return <li key={entry.file} className={entry.tokens ? '' : 'z'} style={{ '--c': color } as React.CSSProperties}><span className="nm" title={docName(entry.file)}>{docName(entry.file)}</span>
        <span className="n">{fmtNumber(entry.tokens ?? 0, locale)}</span><b>{total ? `${((entry.tokens ?? 0) / total * 100).toFixed(1)}%` : '0.0%'}</b></li>;
    })}</ul> : <p className="rs-note">{vi ? 'Luồng Agent chưa ghi số token cho từng tài liệu.' : 'The Agent flow does not record tokens per document yet.'}</p>}
    {known && pages > 1 && <div className="rs-pager"><button type="button" disabled={at === 0} onClick={() => setPage(at - 1)} aria-label={vi ? 'Trang trước' : 'Previous page'}><Icon d={CHEVRON_LEFT} size={14} /></button>
      <span>{at + 1} / {pages}</span><button type="button" disabled={at >= pages - 1} onClick={() => setPage(at + 1)} aria-label={vi ? 'Trang sau' : 'Next page'}><Icon d={CHEVRON_RIGHT} size={14} /></button></div>}
  </Card>;
}

const AUTOPLAY_MS = 10_000;
function Evidence({ files, byFile, locale }: Common) {
  const vi = locale === 'vi', reduced = useReducedMotion();
  const items = useMemo(() => evidenceItems(files, byFile, locale), [files, byFile, locale]);
  const [index, setIndex] = useState(0), paused = useRef(false), [tick, setTick] = useState(0);
  const at = Math.min(index, Math.max(0, items.length - 1)), current = items[at];
  useEffect(() => {
    if (reduced || items.length < 2) return undefined;
    const timer = window.setTimeout(() => { if (!paused.current) setIndex(value => (value >= items.length - 1 ? 0 : value + 1)); setTick(value => value + 1); }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [reduced, items.length, at, tick]);
  const go = (next: number) => { setIndex(Math.max(0, Math.min(items.length - 1, next))); setTick(value => value + 1); };
  const docs = new Set(items.map(item => item.file)).size;
  return <Card area="evid" label={vi ? 'Bằng chứng' : 'Evidence'}>
    <div className="eh"><h3>{vi ? 'Bằng chứng' : 'Evidence'}</h3><span>{docs} {vi ? 'tài liệu' : docs === 1 ? 'document' : 'documents'}</span>
      {current && <span className={`pill v-${current.verdict}`}>{VERDICT_TEXT[current.verdict][vi ? 0 : 1]}</span>}</div>
    <div className="car" aria-roledescription="carousel" onPointerEnter={() => { paused.current = true; }} onPointerLeave={() => { paused.current = false; setTick(value => value + 1); }}
      onFocus={() => { paused.current = true; }} onBlur={() => { paused.current = false; setTick(value => value + 1); }}>
      <div className="ctl">
        <button type="button" className="nav" disabled={at === 0} onClick={() => go(at - 1)} aria-label={vi ? 'Câu trước' : 'Previous'}><Icon d={CHEVRON_UP} size={16} /></button>
        <div className="pos" role="tablist" aria-label={vi ? 'Chọn câu' : 'Pick one'}>{items.slice(0, 12).map((item, position) => <i key={item.key} role="tab" aria-selected={position === at} className={position === at ? 'on' : ''} onClick={() => go(position)} />)}{!items.length && <i className="off" />}</div>
        <button type="button" className="nav" disabled={at >= items.length - 1} onClick={() => go(at + 1)} aria-label={vi ? 'Câu sau' : 'Next'}><Icon d={CHEVRON_DOWN} size={16} /></button>
      </div>
      <div className="slides">{current ? items.map((item, position) => <article key={item.key} className={`slide v-${item.verdict} ${position === at ? 'on' : ''}`} aria-hidden={position !== at}
        aria-roledescription="slide" aria-label={`${position + 1} / ${items.length}`}><div className="box">
        <p className="q">{`“${item.text}”`}</p>
        <dl className="kv"><dt>{vi ? 'Tài liệu' : 'Document'}</dt><dd title={docName(item.file)}>{docName(item.file)}</dd>
          <dt>{vi ? 'Vị trí' : 'Location'}</dt><dd>{item.where}</dd>
          <dt>{vi ? 'Công cụ' : 'Tool'}</dt><dd><code>{item.tool}</code></dd>
          <dt>{vi ? 'Luật khớp' : 'Rule'}</dt><dd title={item.rule ?? undefined}>{item.rule ? <code>{item.rule}</code> : '-'}</dd></dl>
      </div></article>) : <article className="slide on empty"><div className="box">
        <p className="q">{vi ? 'Chưa có câu nào bị gắn cờ trong lượt này.' : 'No sentence was flagged in this round.'}</p>
        <dl className="kv"><dt>{vi ? 'Tài liệu' : 'Document'}</dt><dd>-</dd><dt>{vi ? 'Vị trí' : 'Location'}</dt><dd>-</dd><dt>{vi ? 'Công cụ' : 'Tool'}</dt><dd>-</dd><dt>{vi ? 'Luật khớp' : 'Rule'}</dt><dd>-</dd></dl>
      </div></article>}</div>
    </div>
  </Card>;
}

function Config({ round, locale }: { round: Round; locale: AppLocale }) {
  const vi = locale === 'vi';
  // shortcut: tên model và K ghi cứng như dòng chân thanh bên; chuyển sang đọc từ cấu hình lượt khi agent ghi lại thiết lập từng lượt.
  const rows: Array<[string, string]> = [[vi ? 'Model' : 'Model', 'Qwen3-4B'], [vi ? 'Chế độ' : 'Mode', 'Agent ReAct, K = 16'], [vi ? 'Ngữ cảnh' : 'Context', `${fmtNumber(CHAT_CONTEXT_TOKENS, locale)} tokens`],
    [vi ? 'Bắt đầu' : 'Started', formatClock(round.startedAt)], [vi ? 'Kết thúc' : 'Finished', round.finishedAt ? formatClock(round.finishedAt) : '-'],
    [vi ? 'Thời gian' : 'Duration', round.startedAt && round.finishedAt ? formatDuration(round.finishedAt - round.startedAt, locale) : '-']];
  return <Card area="cfg" label={vi ? 'Cấu hình của lượt' : 'Round settings'}>
    <h3>{vi ? 'Cấu hình của lượt' : 'Round settings'}</h3>
    <dl>{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd title={value}>{value}</dd></div>)}</dl>
  </Card>;
}

const LEGEND: Array<[string, string, string]> = [['ok', 'Ổn định', 'Stable'], ['warn', 'Cần xem xét', 'Needs review'], ['bad', 'Có IPI', 'IPI found'], ['err', 'Lỗi', 'Error']];
function Activity({ files, byFile, startedAt, finishedAt, locale, focus }: Common & { startedAt: number | null; finishedAt: number | null; focus: string | null }) {
  const vi = locale === 'vi';
  const [open, setOpen] = useState<Set<string>>(() => new Set([focus && files.includes(focus) ? focus : files.find(file => byFile[file]?.run && runVerdict(byFile[file].run!, locale) === 'block') ?? files[0]].filter(Boolean) as string[]));
  useEffect(() => { if (focus) setOpen(current => (current.has(focus) ? current : new Set(current).add(focus))); }, [focus]);
  const reads = useMemo(() => readTimes(files, byFile, startedAt), [files, byFile, startedAt]);
  const events = useMemo(() => files.map((file, index) => docEvents(file, byFile[file], reads[index], locale)), [files, byFile, reads, locale]);
  const count = events.reduce((sum, list) => sum + list.length, 0);
  const toggle = (file: string) => setOpen(current => { const next = new Set(current); if (!next.delete(file)) next.add(file); return next; });
  return <Card area="act" label={vi ? 'Hoạt động của lượt quét' : 'Scan activity'}>
    <div className="tl-head"><h3>{vi ? 'Hoạt động' : 'Activity'}</h3>
      <ul className="tl-key" aria-label={vi ? 'Ý nghĩa chấm trạng thái' : 'Dot meaning'}>{LEGEND.map(([kind, viText, enText]) => <li key={kind} className={`d-${kind}`}>{vi ? viText : enText}</li>)}</ul>
      <span>{count} {vi ? 'sự kiện' : 'events'}{startedAt && finishedAt ? ` - ${formatDuration(finishedAt - startedAt, locale)}` : ''}</span></div>
    <div className="tl-scroll">{files.map((file, index) => {
      const state = byFile[file], run = state?.run, verdict: Kind = run ? runVerdict(run, locale) : state?.steps.length ? 'running' : 'pending', isOpen = open.has(file);
      return <div key={file} className="grp">
        <button type="button" className="grp-head" aria-expanded={isOpen} onClick={() => toggle(file)}>
          <i className={`dot v-${verdict}`} aria-hidden="true" /><b title={file}>{docName(file)}</b><small>{run ? formatDuration(run.ms, locale) : ''}</small>
          <em className={`v v-${verdict}`}>{VERDICT_TEXT[verdict][vi ? 0 : 1]}</em><span className={`chev grp-btn ${isOpen ? 'up' : ''}`} aria-hidden="true"><Icon d={CHEVRON_DOWN} size={14} /></span>
        </button>
        {isOpen && <ol className="ev">{events[index].map(event => <EventRow key={event.key} event={event} locale={locale} />)}
          {!run && events[index].length === 0 && <li className="ev-empty">{vi ? 'Chưa có sự kiện nào.' : 'No events yet.'}</li>}</ol>}
      </div>;
    })}</div>
  </Card>;
}

function EventRow({ event, locale }: { event: DocEvent; locale: AppLocale }) {
  return <li className={`lv-${event.level} ${event.conclusion ? 'concl' : ''}`}>
    <span className="t">{formatClock(event.at)}</span>
    <span className="what">{event.conclusion ? <><span>{event.tool}</span><span className="why">{event.text}</span></> : <><code>{event.tool}</code><span>{event.text}</span></>}</span>
    <span className="ms">{event.ms === null ? '-' : formatMs(event.ms, locale)}</span>
  </li>;
}
