import { useEffect, useMemo, useRef, useState } from 'react';
import { buildPipeline, conclusion, formatDuration, formatStep, runVerdict, suggestQuestions, totals, type RunVerdict } from '../../ai/agents/agentView';
import { EMPTY_SESSION, RECENT, useAgent } from '../../store/useAgent';
import { useProjects } from '../../store/useProjects';
import { useStore } from '../../store/useStore';
import { AttachCards } from './AttachCards';
import { ChatText } from './ChatText';
import { useAutoGrow } from './useAutoGrow';
import { Icon, ICONS } from './icons';

const baseName = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;

/** Khung chat sau khi gửi: tin của người dùng căn phải, câu trả lời căn trái không khung (tiến trình, kết luận, đường dẫn sang Kết quả quét). */
/** Khung xương mô phỏng bố cục câu trả lời sắp hiện (đoạn văn, danh sách đánh số, lời dẫn sang Kết quả quét), giảm giật khi nội dung thay vào. */
const SKELETON = {
  answer: [['p', 100, 94, 56], ['li', 86, 48], ['li', 90, 62], ['li', 82], ['p', 72]],
  conclusion: [['p', 96, 58], ['p', 84], ['link', 38]],
} as const;
function ChatSkeleton({ label, kind }: { label: string; kind: keyof typeof SKELETON }) {
  return <div className={`chat-skeleton chat-skeleton-${kind}`} role="status" aria-label={label}>{SKELETON[kind].map(([type, ...widths], index) => <div key={index} className={`skel-${type}`}>
    {type === 'li' && <b />}<span>{widths.map((width, line) => <i key={line} style={{ width: `${width}%` }} />)}</span>
  </div>)}</div>;
}

export function AgentChat({ onOpenResults }: { onOpenResults: (file: string | null) => void }) {
  const locale = useStore(state => state.locale);
  const vi = locale === 'vi';
  const projectId = useProjects(state => state.activeId) ?? RECENT;
  const session = useAgent(state => state.sessions[projectId]) ?? EMPTY_SESSION;
  const { files, byFile, running, prompt } = session;
  const [open, setOpen] = useState(false); // luôn gập sẵn; người dùng bấm vào tiêu đề khi muốn xem từng bước
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [now, setNow] = useState(() => Date.now());
  const end = useRef<HTMLDivElement>(null);
  const { answer, followups } = session;
  const [draft, setDraft] = useState('');
  const draftBox = useRef<HTMLTextAreaElement>(null);
  useAutoGrow(draftBox, draft, 160);
  const lastStatus = followups.at(-1)?.status;
  const asking = followups.some(item => item.status === 'asking');
  const send = () => { const text = draft.trim(); if (!text || running || asking) return; setDraft(''); void useAgent.getState().ask(projectId, text); };

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const runs = useMemo(() => Object.fromEntries(files.map(file => [file, byFile[file]?.run])), [files, byFile]);
  const asked = useMemo(() => [prompt?.text, ...followups.filter(item => item.role === 'user').map(item => item.text)].filter((text): text is string => Boolean(text)), [prompt?.text, followups]);
  const suggestions = useMemo(() => suggestQuestions(files, runs, asked, locale), [files, runs, asked, locale]);
  const stepCount = files.reduce((sum, file) => sum + (byFile[file]?.steps.length ?? 0), 0);
  const summary = totals(files, runs, locale);
  const paragraphs = running || !files.length ? [] : conclusion(files, runs, locale, session.cancelled);
  const firstFlagged = files.find(file => byFile[file]?.run && ['block', 'review'].includes(runVerdict(byFile[file].run!, locale))) ?? files[0] ?? null;
  const elapsed = session.startedAt ? Math.max(0, (session.finishedAt ?? now) - session.startedAt) : 0;
  // Chỉ cuộn xuống khi có câu trả lời/kết luận mới, để tin nhắn của người dùng không bị đẩy khuất trong lúc quét.
  useEffect(() => { end.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); }, [answer?.status, paragraphs.length, followups.length, lastStatus]);

  const mark: Record<string, string> = { done: '✓', active: '●', error: '✕' };
  const verdictText: Record<RunVerdict, string> = vi ? { block: 'đáng ngờ', review: 'cần xem xét', allow: 'không phát hiện', error: 'không đọc được' } : { block: 'suspicious', review: 'needs review', allow: 'nothing found', error: 'unreadable' };
  const title = running ? (vi ? `Đang điều tra ${summary.done}/${Math.max(summary.total, 1)} tài liệu…` : `Investigating ${summary.done}/${Math.max(summary.total, 1)} documents…`)
    : (vi ? `Đã chạy ${stepCount} bước điều tra` : `Ran ${stepCount} investigation steps`);

  return <section className="chat-thread" aria-label={vi ? 'Cuộc trò chuyện' : 'Conversation'}>
    {prompt && <div className="chat-user">
      {prompt.cards.length > 0 && <AttachCards cards={prompt.cards} label={vi ? 'Tệp đã gửi' : 'Sent files'} />}
      {prompt.text && <p className="chat-user-text">{prompt.text}</p>}
    </div>}
    <div className="chat-bot" aria-live="polite">
      {answer && <div className="chat-answer">
        {answer.status === 'asking' ? <ChatSkeleton kind="answer" label={vi ? 'Đang trả lời câu hỏi của bạn…' : 'Answering your question…'} />
          : answer.status === 'done' ? <ChatText text={answer.text} />
            : <p className="shell-notice" role="alert">{vi ? 'Chưa trả lời được câu hỏi (mô hình local không phản hồi); phần quét tài liệu vẫn chạy bình thường.' : 'Could not answer the question (the local model did not respond); the document scan still runs.'}</p>}
      </div>}
      <button type="button" className="chat-steps-toggle" aria-expanded={open} onClick={() => setOpen(value => !value)}>
        {running && <span className="chat-dots" aria-hidden="true"><i /><i /><i /></span>}<span>{title}</span>
        {!running && elapsed > 0 && <small>· {formatDuration(elapsed, locale)}</small>}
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
      {running && <button type="button" className="shell-link" onClick={() => void window.owaspWorkbench?.stopScan()}>{vi ? 'Dừng quét' : 'Stop'}</button>}
      {session.error && <p className="shell-notice" role="alert">{session.error}</p>}
      {running && paragraphs.length === 0 && <ChatSkeleton label={vi ? 'Đang tổng hợp kết luận…' : 'Preparing the conclusion…'} kind="conclusion" />}
      {paragraphs.length > 0 && <div className="chat-answer">
        {paragraphs.map(text => <p key={text}>{text}</p>)}
        <button type="button" className="chat-open" onClick={() => onOpenResults(firstFlagged)}>{vi ? 'Xem chi tiết trong Kết quả quét' : 'See details in Scan results'} →</button>
      </div>}
    </div>
    {followups.map(item => item.role === 'user'
      ? <div key={item.id} className="chat-user"><p className="chat-user-text">{item.text}</p></div>
      : <div key={item.id} className="chat-bot">{item.status === 'asking'
        ? <ChatSkeleton kind="answer" label={vi ? 'Đang trả lời…' : 'Answering…'} />
        : item.status === 'error' ? <p className="shell-notice" role="alert">{vi ? 'Chưa trả lời được (mô hình local không phản hồi).' : 'Could not answer (the local model did not respond).'}</p>
          : <ChatText text={item.text} />}</div>)}
    {!running && !asking && files.length > 0 && suggestions.length > 0 && <div className="chat-suggest" aria-label={vi ? 'Gợi ý câu hỏi' : 'Suggested questions'}>
      <small>{vi ? 'Gợi ý' : 'Suggestions'}</small>
      {suggestions.map(question => <button key={question} type="button" onClick={() => void useAgent.getState().ask(projectId, question)}>{question}<Icon d={ICONS.up} size={14} /></button>)}
    </div>}
    <div ref={end} />
    <div className="chat-composer">
      <div className="shell-composer">
        <textarea ref={draftBox} rows={1} value={draft} disabled={running || asking} onChange={event => setDraft(event.target.value)}
          onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(); } }}
          placeholder={vi ? 'Hỏi thêm về kết quả hoặc về chỉ dẫn ẩn…' : 'Ask a follow-up about the results or hidden instructions…'} aria-label={vi ? 'Hỏi thêm' : 'Ask a follow-up'} />
        <div className="shell-composer-bar">
          <span className="shell-model" title="qwen3:4b-instruct-2507-q4_K_M">Qwen3-4B · K = 16</span>
          <button type="button" className="shell-send" disabled={running || asking || !draft.trim()} onClick={send} aria-label={vi ? 'Gửi' : 'Send'}><Icon d={ICONS.up} /></button>
        </div>
      </div>
      <small>{vi ? 'Kora.i chạy mô hình nhỏ trên máy nên có thể sai. Hãy kiểm tra lại thông tin quan trọng.' : 'Kora.i runs a small on-device model and can make mistakes. Verify important information.'}</small>
    </div>
  </section>;
}
