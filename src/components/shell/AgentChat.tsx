import { useEffect, useMemo, useRef, useState } from 'react';
import { stepDetail } from '../../ai/agents/resultsView';
import { buildPipeline, conclusion, formatDuration, formatStep, runVerdict, suggestQuestions, totals, type RunVerdict } from '../../ai/agents/agentView';
import { EMPTY_SESSION, RECENT, useAgent, type AgentAnswer, type AgentFileState } from '../../store/useAgent';
import { useProjects } from '../../store/useProjects';
import { useStore } from '../../store/useStore';
import { StepDetail } from './StepDetail';
import { AttachCards } from './AttachCards';
import { ChatText } from './ChatText';
import { useAutoGrow } from './useAutoGrow';
import { useStaging } from './useStaging';
import { Icon, ICONS } from './icons';

const baseName = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;

export interface Reveal { file: string; stage: string; n: number }
let handledReveal = 0; // yêu cầu mở bước đã xử lý, để quay lại tab chat không mở lại lần nữa
interface BlockProps {
  files: string[]; byFile: Record<string, AgentFileState>; active: boolean; startedAt: number | null; cancelled: boolean;
  answer?: AgentAnswer | null; error?: string; rescanned?: string[]; reveal?: Reveal | null; onOpenResults: (file: string | null) => void;
}

const rescannedNames = (keys: string[], vi: boolean) => keys.slice(0, 3).map(key => (key.startsWith('text:') ? (vi ? 'văn bản đã dán' : 'the pasted text') : baseName(key))).join(', ')
  + (keys.length > 3 ? (vi ? ` và ${keys.length - 3} tài liệu khác` : ` and ${keys.length - 3} more`) : '');

/** Một khối trả lời của trợ lý cho một lượt quét: câu trả lời nhanh (nếu có), tiến trình thu gọn, kết luận kèm đường dẫn sang Kết quả quét. */
function ScanBlock({ files, byFile, active, startedAt, cancelled, answer, error, rescanned, reveal, onOpenResults }: BlockProps) {
  const locale = useStore(state => state.locale);
  const vi = locale === 'vi';
  const [open, setOpen] = useState(false); // luôn gập sẵn; người dùng bấm vào tiêu đề khi muốn xem từng bước
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [openStages, setOpenStages] = useState<ReadonlySet<string>>(new Set());
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!reveal || reveal.n <= handledReveal || !files.includes(reveal.file)) return;
    const key = `${reveal.file}:${reveal.stage}`;
    setOpen(true); setToggled(current => ({ ...current, [reveal.file]: true })); setOpenStages(current => new Set(current).add(key));
    // Chờ khung mở xong rồi cuộn tới thẻ của bước.
    window.setTimeout(() => { const nodes = root.current?.querySelectorAll(`[data-step="${CSS.escape(key)}"]`); nodes?.[nodes.length - 1]?.scrollIntoView?.({ block: 'center', behavior: 'smooth' }); }, 60);
  }, [reveal, files]);
  const flipStage = (key: string) => setOpenStages(current => { const next = new Set(current); if (!next.delete(key)) next.add(key); return next; });
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [active]);

  const runs = useMemo(() => Object.fromEntries(files.map(file => [file, byFile[file]?.run])), [files, byFile]);
  const stepCount = files.reduce((sum, file) => sum + (byFile[file]?.steps.length ?? 0), 0);
  const summary = totals(files, runs, locale);
  const paragraphs = active || !files.length ? [] : conclusion(files, runs, locale, cancelled);
  const firstFlagged = files.find(file => byFile[file]?.run && ['block', 'review'].includes(runVerdict(byFile[file].run!, locale))) ?? files[0] ?? null;
  const elapsed = active ? Math.max(0, now - (startedAt ?? now)) : files.reduce((sum, file) => sum + (runs[file]?.ms ?? 0), 0);

  const mark: Record<string, string> = { done: '✓', active: '●', error: '✕' };
  const verdictText: Record<RunVerdict, string> = vi ? { block: 'nguy hiểm', review: 'nghi vấn', allow: 'an toàn', error: 'không xác định' } : { block: 'dangerous', review: 'suspicious', allow: 'safe', error: 'unknown' };
  const title = active ? (vi ? `Đang điều tra ${summary.done}/${Math.max(summary.total, 1)} tài liệu…` : `Investigating ${summary.done}/${Math.max(summary.total, 1)} documents…`)
    : (vi ? `Đã chạy ${stepCount} bước điều tra` : `Ran ${stepCount} investigation steps`);

  return <div className="chat-bot" aria-live="polite" ref={root}>
    {answer && <div className="chat-answer">
      {answer.status === 'asking' ? <p className="chat-asking"><span className="chat-dots" aria-hidden="true"><i /><i /><i /></span>{vi ? 'Đang trả lời câu hỏi của bạn…' : 'Answering your question…'}</p>
        : answer.status === 'done' ? <ChatText text={answer.text} />
        : answer.status === 'stopped' ? <p className="chat-stopped">{vi ? 'Đã dừng trả lời.' : 'Stopped.'}</p>
          : <p className="shell-notice" role="alert">{vi ? 'Chưa trả lời được câu hỏi (mô hình local không phản hồi); phần quét tài liệu vẫn chạy bình thường.' : 'Could not answer the question (the local model did not respond); the document scan still runs.'}</p>}
    </div>}
    <button type="button" className="chat-steps-toggle" aria-expanded={open} onClick={() => setOpen(value => !value)}>
      {active && <span className="chat-dots" aria-hidden="true"><i /><i /><i /></span>}<span>{title}</span>
      {!active && elapsed > 0 && <small>· {formatDuration(elapsed, locale)}</small>}
      <span className={`chat-chevron ${open ? 'is-open' : ''}`}><Icon d={ICONS.chevron} size={14} /></span>
    </button>
    {open && <ul className="chat-steps">{files.length ? files.map(file => {
      const state = byFile[file], run = state?.run;
      const stages = buildPipeline(state?.steps ?? [], Boolean(run), locale, run ? !run.extractOk : false).filter(stage => ['done', 'active', 'error'].includes(stage.status) && stage.id !== 'conclude');
      const expanded = toggled[file] ?? !run; // đang điều tra thì mở sẵn, xong thì gập
      return <li key={file}>
        <button type="button" className="chat-file" aria-expanded={expanded} onClick={() => setToggled(current => ({ ...current, [file]: !expanded }))}>
          <strong title={file}>{baseName(file)}</strong><small>{run ? verdictText[runVerdict(run, locale)] : state ? (vi ? 'đang điều tra' : 'investigating') : (vi ? 'đang chờ' : 'queued')}</small>
          <span className={`chat-chevron chat-row-chevron ${expanded ? 'is-open' : ''}`}><Icon d={ICONS.chevron} size={14} /></span>
        </button>
        {expanded && stages.length > 0 && <ol>{stages.map(stage => {
          const key = `${file}:${stage.id}`, detail = stage.status === 'done' || stage.status === 'error' ? stepDetail(stage.id, state, locale) : null, shown = openStages.has(key);
          const row = <>
            <b aria-hidden="true">{mark[stage.status]}</b><span>{stage.label}</span>
            <small>{stage.status === 'done' && stage.ms !== undefined ? formatStep(stage.ms, locale) : stage.status === 'active' ? (stage.id === 'judge_sentence' && state?.progress?.total ? `${state.progress.done}/${state.progress.total} ${vi ? 'câu' : 'asked'}` : vi ? 'đang chạy' : 'running') : ''}</small>
          </>;
          return <li key={stage.id} data-step={key} className={`chat-stage chat-stage-${stage.status}`}>
            {detail ? <button type="button" className="chat-stage-row" aria-expanded={shown} onClick={() => flipStage(key)}>{row}<span className={`chat-chevron chat-row-chevron ${shown ? 'is-open' : ''}`}><Icon d={ICONS.chevron} size={14} /></span></button> : <div className="chat-stage-row">{row}</div>}
            {stage.id === 'judge_sentence' && stage.status === 'active' && state?.progress?.total ? <span className="chat-stage-bar" role="progressbar" aria-valuemin={0} aria-valuemax={state.progress.total} aria-valuenow={state.progress.done}><i style={{ width: `${Math.round(100 * state.progress.done / state.progress.total)}%` }} /></span> : null}
            {detail && shown && <StepDetail text={detail} vi={vi} />}
          </li>;
        })}</ol>}
      </li>;
    }) : <li className="chat-wait">{vi ? 'Đang đọc tài liệu…' : 'Reading documents…'}</li>}</ul>}
    {error && <p className="shell-notice" role="alert">{error}</p>}
    {paragraphs.length > 0 && <div className="chat-answer">
      {rescanned && rescanned.length > 0 && !cancelled && <p>{vi ? 'Đã cập nhật lại kết quả quét cho ' : 'Scan results updated for '}{rescannedNames(rescanned, vi)}.</p>}
      {paragraphs.map(text => <p key={text}>{text}</p>)}
      <button type="button" className="chat-open" onClick={() => onOpenResults(firstFlagged)}>{vi ? 'Xem chi tiết trong Kết quả quét' : 'See details in Scan results'} →</button>
    </div>}
  </div>;
}

/** Khung chat sau khi gửi: tin của người dùng căn phải, câu trả lời căn trái không khung. Gửi thêm tệp ở ô dưới thì quét tiếp trong cùng cuộc trò chuyện. */
export function AgentChat({ onOpenResults, reveal }: { onOpenResults: (file: string | null) => void; reveal?: Reveal | null }) {
  const locale = useStore(state => state.locale);
  const vi = locale === 'vi';
  const projectId = useProjects(state => state.activeId) ?? RECENT;
  const session = useAgent(state => state.sessions[projectId]) ?? EMPTY_SESSION;
  const scanItem = useAgent(state => state.scanItem);
  const { files, byFile, running, prompt, answer, followups } = session;
  const end = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState('');
  const draftBox = useRef<HTMLTextAreaElement>(null);
  const lastStatus = followups.at(-1)?.status;
  const asking = followups.some(item => item.status === 'asking');
  const busy = running || asking;
  const { staged, setStaged, notice, setNotice, pick, unstage, drop } = useStaging(vi, busy);
  useAutoGrow(draftBox, draft, 160);

  const runs = useMemo(() => Object.fromEntries(files.map(file => [file, byFile[file]?.run])), [files, byFile]);
  const asked = useMemo(() => [prompt?.text, ...followups.filter(item => item.role === 'user').map(item => item.text)].filter((text): text is string => Boolean(text)), [prompt?.text, followups]);
  const suggestions = useMemo(() => suggestQuestions(files, runs, asked, locale), [files, runs, asked, locale]);
  const later = useMemo(() => followups.filter(item => item.scan), [followups]);
  const laterFiles = useMemo(() => new Set(later.flatMap(item => item.scan?.files ?? [])), [later]);
  const firstFiles = useMemo(() => files.filter(file => !laterFiles.has(file)), [files, laterFiles]);
  const lastScanId = later.at(-1)?.id ?? null;
  // Chỉ cuộn xuống khi có nội dung mới, để tin nhắn của người dùng không bị đẩy khuất trong lúc quét.
  useEffect(() => { end.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); }, [answer?.status, running, followups.length, lastStatus]);

  const pending = session.pendingRescan;
  const [custom, setCustom] = useState(false);
  const [customText, setCustomText] = useState('');
  const answer_ = (text: string, choice?: 'yes' | 'no') => { setCustom(false); setCustomText(''); void useAgent.getState().answerRescan(projectId, text, choice); };
  // Các khối con chạy effect trước; sau đó đánh dấu yêu cầu đã xử lý.
  useEffect(() => { if (reveal) handledReveal = reveal.n; }, [reveal]);
  const send = async () => {
    if (busy) return;
    const text = draft.trim();
    if (staged) {
      const store = useAgent.getState(), { cards, target } = staged;
      setStaged(null); setDraft('');
      // Nội dung đã quét và chưa đổi (tệp, tệp trong thư mục, văn bản dán): hỏi lại người dùng trước khi quét; đã sửa thì quét như mới.
      const { dups, files } = await store.findScanned(projectId, target);
      if (dups.length) store.askRescan(projectId, cards, target.folderPath && files ? { filePaths: files } : target, dups, text || undefined);
      else void store.add(projectId, target, { cards, text: text || undefined }, text || undefined);
      return;
    }
    if (!text) return;
    setDraft('');
    if (pending) answer_(text); else void useAgent.getState().ask(projectId, text);
  };
  const pasteToScan = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) setStaged({ cards: [{ key: 'clipboard', name: vi ? 'Văn bản đã dán' : 'Pasted text', badge: 'TXT', sub: `${text.length} ${vi ? 'ký tự' : 'chars'}` }], target: { text } });
      setNotice('');
    } catch { setNotice(vi ? 'Không đọc được bộ nhớ tạm.' : 'Cannot read the clipboard.'); }
  };

  return <section className="chat-thread" aria-label={vi ? 'Cuộc trò chuyện' : 'Conversation'}>
    {prompt && <div className="chat-user">
      {prompt.cards.length > 0 && <AttachCards cards={prompt.cards} label={vi ? 'Tệp đã gửi' : 'Sent files'} />}
      {prompt.text && <p className="chat-user-text">{prompt.text}</p>}
    </div>}
    <ScanBlock reveal={reveal} files={firstFiles} byFile={byFile} active={running && !scanItem} startedAt={session.startedAt} cancelled={session.cancelled && later.length === 0}
      answer={answer} error={later.length === 0 ? session.error : ''} onOpenResults={onOpenResults} />
    {followups.map(item => item.scan
      ? <ScanBlock key={item.id} files={item.scan.files} byFile={byFile} active={running && scanItem === item.id} startedAt={item.scan.startedAt} cancelled={item.scan.cancelled}
        answer={item.answer} error={item.id === lastScanId ? session.error : ''} rescanned={item.scan.rescanned} reveal={reveal} onOpenResults={onOpenResults} />
      : item.role === 'user'
        ? <div key={item.id} className="chat-user">
          {item.cards && item.cards.length > 0 && <AttachCards cards={item.cards} label={vi ? 'Tệp đã gửi' : 'Sent files'} />}
          {item.text && <p className="chat-user-text">{item.text}</p>}
        </div>
        : <div key={item.id} className="chat-bot">{item.status === 'asking'
          ? <p className="chat-asking"><span className="chat-dots" aria-hidden="true"><i /><i /><i /></span>{vi ? 'Đang trả lời…' : 'Answering…'}</p>
          : item.status === 'stopped' ? <p className="chat-stopped">{vi ? 'Đã dừng trả lời.' : 'Stopped.'}</p>
          : item.status === 'error' ? <p className="shell-notice" role="alert">{vi ? 'Chưa trả lời được (mô hình local không phản hồi).' : 'Could not answer (the local model did not respond).'}</p>
            : <ChatText text={item.text} />}</div>)}
    {!busy && pending && <div className="chat-suggest" aria-label={vi ? 'Trả lời' : 'Reply'}>
      <small>{vi ? 'Gợi ý' : 'Suggestions'}</small>
      <button type="button" onClick={() => answer_(vi ? 'Có, quét lại' : 'Yes, scan again', 'yes')}>{vi ? 'Có, quét lại' : 'Yes, scan again'}<Icon d={ICONS.up} size={14} /></button>
      <button type="button" onClick={() => answer_(vi ? 'Không, giữ kết quả cũ' : 'No, keep the old results', 'no')}>{vi ? 'Không, giữ kết quả cũ' : 'No, keep the old results'}<Icon d={ICONS.up} size={14} /></button>
      <button type="button" aria-expanded={custom} onClick={() => setCustom(open => !open)}>{vi ? 'Khác… (nhập câu trả lời của bạn)' : 'Other… (type your own answer)'}<Icon d={ICONS.up} size={14} /></button>
      {custom && <form className="chat-suggest-custom" onSubmit={event => { event.preventDefault(); if (customText.trim()) answer_(customText); }}>
        <input value={customText} autoFocus onChange={event => setCustomText(event.target.value)} placeholder={vi ? 'Nhập câu trả lời của bạn…' : 'Type your answer…'} aria-label={vi ? 'Câu trả lời của bạn' : 'Your answer'} />
        <button type="submit" disabled={!customText.trim()} aria-label={vi ? 'Gửi' : 'Send'}><Icon d={ICONS.up} size={14} /></button>
      </form>}
    </div>}
    {!busy && !pending && files.length > 0 && suggestions.length > 0 && <div className="chat-suggest" aria-label={vi ? 'Gợi ý câu hỏi' : 'Suggested questions'}>
      <small>{vi ? 'Gợi ý' : 'Suggestions'}</small>
      {suggestions.map(question => <button key={question} type="button" onClick={() => void useAgent.getState().ask(projectId, question)}>{question}<Icon d={ICONS.up} size={14} /></button>)}
    </div>}
    <div ref={end} />
    <div className="chat-composer" onDragOver={event => { if (event.dataTransfer.types.includes('Files')) event.preventDefault(); }} onDrop={drop}>
      <div className="shell-composer">
        {staged && <AttachCards cards={staged.cards} onRemove={unstage} label={vi ? 'Mục đã chọn' : 'Selected items'} removeLabel={name => (vi ? `Bỏ ${name}` : `Remove ${name}`)} />}
        <textarea ref={draftBox} rows={1} value={draft} disabled={busy} onChange={event => setDraft(event.target.value)}
          onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void send(); } }}
          placeholder={staged ? (vi ? 'Thêm câu hỏi kèm theo (không bắt buộc)…' : 'Add a question (optional)…') : (vi ? 'Hỏi thêm về kết quả, hoặc thêm tài liệu để quét tiếp…' : 'Ask a follow-up, or add documents to scan…')} aria-label={vi ? 'Hỏi thêm' : 'Ask a follow-up'} />
        <div className="shell-composer-bar">
          <div className="shell-composer-tools">
            <button type="button" disabled={busy} onClick={() => void pick('files')} aria-label={vi ? 'Đính kèm tệp' : 'Attach files'} title={vi ? 'Đính kèm tệp' : 'Attach files'}><Icon d={ICONS.clip} /></button>
            <button type="button" disabled={busy} onClick={() => void pick('folder')} aria-label={vi ? 'Chọn thư mục' : 'Pick a folder'} title={vi ? 'Chọn thư mục' : 'Pick a folder'}><Icon d={ICONS.folder} /></button>
            <button type="button" disabled={busy} onClick={() => void pasteToScan()} aria-label={vi ? 'Dán văn bản để quét' : 'Paste text to scan'} title={vi ? 'Dán văn bản để quét' : 'Paste text to scan'}><Icon d={ICONS.paste} /></button>
          </div>
          <span className="shell-model" title="qwen3:4b-instruct-2507-q4_K_M">Qwen3-4B · K = 16</span>
          {busy
            ? <button type="button" className="shell-send is-stop" onClick={() => useAgent.getState().stop(projectId)} aria-label={vi ? 'Dừng' : 'Stop'} title={vi ? 'Dừng' : 'Stop'}><Icon d={ICONS.stop} /></button>
            : <button type="button" className="shell-send" disabled={!draft.trim() && !staged} onClick={() => void send()} aria-label={vi ? 'Gửi' : 'Send'}><Icon d={ICONS.up} /></button>}
        </div>
      </div>
      {notice && <p className="shell-notice" role="alert">{notice}</p>}
      <small>{vi ? 'Kora.i chạy mô hình nhỏ trên máy nên có thể sai. Hãy kiểm tra lại thông tin quan trọng.' : 'Kora.i runs a small on-device model and can make mistakes. Verify important information.'}</small>
    </div>
  </section>;
}
