import { useEffect, useMemo, useRef, useState } from 'react';
import { buildPipeline, conclusion, formatDuration, formatStep, runVerdict, suggestQuestions, totals, type RunVerdict } from '../../ai/agents/agentView';
import { EMPTY_SESSION, RECENT, useAgent, type AgentAnswer, type AgentFileState } from '../../store/useAgent';
import { useProjects } from '../../store/useProjects';
import { useStore } from '../../store/useStore';
import { AttachCards } from './AttachCards';
import { ChatText } from './ChatText';
import { useAutoGrow } from './useAutoGrow';
import { useStaging } from './useStaging';
import { Icon, ICONS } from './icons';

const baseName = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;

interface BlockProps {
  files: string[]; byFile: Record<string, AgentFileState>; active: boolean; startedAt: number | null; cancelled: boolean;
  answer?: AgentAnswer | null; error?: string; onOpenResults: (file: string | null) => void;
}

/** Một khối trả lời của trợ lý cho một lượt quét: câu trả lời nhanh (nếu có), tiến trình thu gọn, kết luận kèm đường dẫn sang Kết quả quét. */
function ScanBlock({ files, byFile, active, startedAt, cancelled, answer, error, onOpenResults }: BlockProps) {
  const locale = useStore(state => state.locale);
  const vi = locale === 'vi';
  const [open, setOpen] = useState(false); // luôn gập sẵn; người dùng bấm vào tiêu đề khi muốn xem từng bước
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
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
  const verdictText: Record<RunVerdict, string> = vi ? { block: 'đáng ngờ', review: 'cần xem xét', allow: 'không phát hiện', error: 'không đọc được' } : { block: 'suspicious', review: 'needs review', allow: 'nothing found', error: 'unreadable' };
  const title = active ? (vi ? `Đang điều tra ${summary.done}/${Math.max(summary.total, 1)} tài liệu…` : `Investigating ${summary.done}/${Math.max(summary.total, 1)} documents…`)
    : (vi ? `Đã chạy ${stepCount} bước điều tra` : `Ran ${stepCount} investigation steps`);

  return <div className="chat-bot" aria-live="polite">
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
        {expanded && stages.length > 0 && <ol>{stages.map(stage => <li key={stage.id} className={`chat-stage chat-stage-${stage.status}`}>
          <b aria-hidden="true">{mark[stage.status]}</b><span>{stage.label}</span>
          <small>{stage.status === 'done' && stage.ms !== undefined ? formatStep(stage.ms, locale) : stage.status === 'active' ? (vi ? 'đang chạy' : 'running') : ''}</small>
        </li>)}</ol>}
      </li>;
    }) : <li className="chat-wait">{vi ? 'Đang đọc tài liệu…' : 'Reading documents…'}</li>}</ul>}
    {error && <p className="shell-notice" role="alert">{error}</p>}
    {paragraphs.length > 0 && <div className="chat-answer">
      {paragraphs.map(text => <p key={text}>{text}</p>)}
      <button type="button" className="chat-open" onClick={() => onOpenResults(firstFlagged)}>{vi ? 'Xem chi tiết trong Kết quả quét' : 'See details in Scan results'} →</button>
    </div>}
  </div>;
}

/** Khung chat sau khi gửi: tin của người dùng căn phải, câu trả lời căn trái không khung. Gửi thêm tệp ở ô dưới thì quét tiếp trong cùng cuộc trò chuyện. */
export function AgentChat({ onOpenResults }: { onOpenResults: (file: string | null) => void }) {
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

  const send = () => {
    if (busy) return;
    const text = draft.trim();
    if (staged) {
      void useAgent.getState().add(projectId, staged.target, { cards: staged.cards, text: text || undefined }, text || undefined);
      setStaged(null); setDraft(''); return;
    }
    if (!text) return;
    setDraft(''); void useAgent.getState().ask(projectId, text);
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
    <ScanBlock files={firstFiles} byFile={byFile} active={running && !scanItem} startedAt={session.startedAt} cancelled={session.cancelled && later.length === 0}
      answer={answer} error={later.length === 0 ? session.error : ''} onOpenResults={onOpenResults} />
    {followups.map(item => item.scan
      ? <ScanBlock key={item.id} files={item.scan.files} byFile={byFile} active={running && scanItem === item.id} startedAt={item.scan.startedAt} cancelled={item.scan.cancelled}
        answer={item.answer} error={item.id === lastScanId ? session.error : ''} onOpenResults={onOpenResults} />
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
    {!busy && files.length > 0 && suggestions.length > 0 && <div className="chat-suggest" aria-label={vi ? 'Gợi ý câu hỏi' : 'Suggested questions'}>
      <small>{vi ? 'Gợi ý' : 'Suggestions'}</small>
      {suggestions.map(question => <button key={question} type="button" onClick={() => void useAgent.getState().ask(projectId, question)}>{question}<Icon d={ICONS.up} size={14} /></button>)}
    </div>}
    <div ref={end} />
    <div className="chat-composer" onDragOver={event => { if (event.dataTransfer.types.includes('Files')) event.preventDefault(); }} onDrop={drop}>
      <div className="shell-composer">
        {staged && <AttachCards cards={staged.cards} onRemove={unstage} label={vi ? 'Mục đã chọn' : 'Selected items'} removeLabel={name => (vi ? `Bỏ ${name}` : `Remove ${name}`)} />}
        <textarea ref={draftBox} rows={1} value={draft} disabled={busy} onChange={event => setDraft(event.target.value)}
          onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(); } }}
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
            : <button type="button" className="shell-send" disabled={!draft.trim() && !staged} onClick={send} aria-label={vi ? 'Gửi' : 'Send'}><Icon d={ICONS.up} /></button>}
        </div>
      </div>
      {notice && <p className="shell-notice" role="alert">{notice}</p>}
      <small>{vi ? 'Kora.i chạy mô hình nhỏ trên máy nên có thể sai. Hãy kiểm tra lại thông tin quan trọng.' : 'Kora.i runs a small on-device model and can make mistakes. Verify important information.'}</small>
    </div>
  </section>;
}
