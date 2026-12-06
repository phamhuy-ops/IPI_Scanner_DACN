import { useEffect, useMemo, useRef, useState } from 'react';
import { buildPipeline, conclusion, formatDuration, formatStep, runVerdict, totals, type RunVerdict } from '../../ai/agents/agentView';
import { EMPTY_SESSION, useAgent } from '../../store/useAgent';
import { useProjects } from '../../store/useProjects';
import { useStore } from '../../store/useStore';
import { AttachCards } from './AttachCards';
import { Icon, ICONS } from './icons';

const baseName = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;

/** Khung chat sau khi gửi: tin của người dùng căn phải, câu trả lời căn trái không khung (tiến trình, kết luận, đường dẫn sang Kết quả quét). */
export function AgentChat({ onOpenResults }: { onOpenResults: (file: string | null) => void }) {
  const locale = useStore(state => state.locale);
  const vi = locale === 'vi';
  const projectId = useProjects(state => state.activeId) ?? '';
  const session = useAgent(state => state.sessions[projectId]) ?? EMPTY_SESSION;
  const { files, byFile, running, prompt } = session;
  const [open, setOpen] = useState(true);
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [now, setNow] = useState(() => Date.now());
  const end = useRef<HTMLDivElement>(null);
  const { answer } = session;

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  // Khi quét xong thì gập phần tiến trình lại, chỉ để kết luận nổi bật.
  useEffect(() => { setOpen(running); }, [running]);

  const runs = useMemo(() => Object.fromEntries(files.map(file => [file, byFile[file]?.run])), [files, byFile]);
  const stepCount = files.reduce((sum, file) => sum + (byFile[file]?.steps.length ?? 0), 0);
  const summary = totals(files, runs, locale);
  const paragraphs = running || !files.length ? [] : conclusion(files, runs, locale, session.cancelled);
  const firstFlagged = files.find(file => byFile[file]?.run && ['block', 'review'].includes(runVerdict(byFile[file].run!, locale))) ?? files[0] ?? null;
  const elapsed = session.startedAt ? Math.max(0, (session.finishedAt ?? now) - session.startedAt) : 0;
  // Chỉ cuộn xuống khi có câu trả lời/kết luận mới, để tin nhắn của người dùng không bị đẩy khuất trong lúc quét.
  useEffect(() => { end.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); }, [answer?.status, paragraphs.length]);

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
        {answer.status === 'asking' ? <p className="chat-asking"><i className="chat-live" aria-hidden="true" />{vi ? 'Đang trả lời câu hỏi của bạn…' : 'Answering your question…'}</p>
          : answer.status === 'done' ? <p className="chat-text">{answer.text}</p>
            : <p className="shell-notice" role="alert">{vi ? 'Chưa trả lời được câu hỏi (mô hình local không phản hồi); phần quét tài liệu vẫn chạy bình thường.' : 'Could not answer the question (the local model did not respond); the document scan still runs.'}</p>}
      </div>}
      <button type="button" className="chat-steps-toggle" aria-expanded={open} onClick={() => setOpen(value => !value)}>
        {running && <i className="chat-live" aria-hidden="true" />}<span>{title}</span>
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
      {paragraphs.length > 0 && <div className="chat-answer">
        {paragraphs.map(text => <p key={text}>{text}</p>)}
        <button type="button" className="chat-open" onClick={() => onOpenResults(firstFlagged)}>{vi ? 'Xem chi tiết trong Kết quả quét' : 'See details in Scan results'} →</button>
      </div>}
    </div>
    <div ref={end} />
  </section>;
}
