import { useEffect, useMemo, useState } from 'react';
import { buildPipeline, formatStep, runVerdict, suspiciousSpots, type RunVerdict } from '../../ai/agents/agentView';
import { CHAT_CONTEXT_TOKENS, estimateChatTokens } from '../../ai/agents/askQuestion';
import { EMPTY_SESSION, RECENT, chatInputs, useAgent } from '../../store/useAgent';
import { useProjects } from '../../store/useProjects';
import { useStore } from '../../store/useStore';
import { Icon, ICONS } from './icons';

const baseName = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;
const MAX_STEPS = 14, MAX_SPOTS = 5;

/** Thanh bên phải của khung chat: môi trường (Ollama, thư mục, tài liệu), tiến trình các bước đã chạy và kết quả các vị trí đáng ngờ. */
export function AgentSidePanel({ onOpenResults }: { onOpenResults: (file: string) => void }) {
  const locale = useStore(state => state.locale);
  const ollama = useStore(state => state.ollamaStatus);
  const vi = locale === 'vi';
  const projectId = useProjects(state => state.activeId) ?? RECENT;
  const session = useAgent(state => state.sessions[projectId]) ?? EMPTY_SESSION;
  const { files, byFile, running, prompt } = session;
  const [showAll, setShowAll] = useState(false);
  useEffect(() => { void useStore.getState().checkOllamaStatus(); }, []);

  const folder = prompt?.cards.find(card => card.badge === 'THƯ MỤC' || card.badge === 'FOLDER');
  const steps = useMemo(() => files.flatMap(file => {
    const state = byFile[file], run = state?.run;
    return buildPipeline(state?.steps ?? [], Boolean(run), locale, run ? !run.extractOk : false)
      .filter(stage => stage.status === 'done' && stage.id !== 'conclude' && stage.id !== 'read')
      .map(stage => ({ key: `${file}:${stage.id}`, label: stage.label, file, ms: stage.ms }));
  }).slice(-MAX_STEPS), [files, byFile, locale]);
  const spots = useMemo(() => files.flatMap(file => {
    const state = byFile[file];
    return state?.run ? suspiciousSpots(state.run, state.positions, locale).map((spot, index) => ({ ...spot, file, key: `${file}:${index}` })) : [];
  }), [files, byFile, locale]);
  const used = useMemo(() => estimateChatTokens(chatInputs(session, locale)), [session, locale]);
  const percent = Math.round(used / CHAT_CONTEXT_TOKENS * 100);
  const tier = percent > 75 ? 3 : percent > 50 ? 2 : percent > 25 ? 1 : 0; // xanh lá → vàng → cam → đỏ
  const verdicts = files.map(file => ({ file, verdict: byFile[file]?.run ? runVerdict(byFile[file].run!, locale) : null }));

  const verdictText: Record<RunVerdict, string> = vi ? { block: 'Đáng ngờ', review: 'Cần xem xét', allow: 'Không phát hiện', error: 'Không đọc được' } : { block: 'Suspicious', review: 'Needs review', allow: 'Nothing found', error: 'Unreadable' };
  const ollamaText = !ollama.checked ? (vi ? 'Đang kiểm tra' : 'Checking') : ollama.available ? (vi ? 'Đang chạy' : 'Running') : (vi ? 'Không khả dụng' : 'Unavailable');

  return <aside className="shell-side" aria-label={vi ? 'Môi trường, tiến trình và kết quả' : 'Environment, progress and results'}>
    <h2 className="shell-label">{vi ? 'MÔI TRƯỜNG' : 'ENVIRONMENT'}</h2>
    <ul className="side-list">
      <li><span><Icon d={ICONS.shield} size={16} />Ollama</span><b><i className={`side-dot ${ollama.available ? 'ok' : ''}`} aria-hidden="true" />{ollamaText}</b></li>
      <li><span><Icon d={ICONS.scan} size={16} />{vi ? 'Mô hình' : 'Model'}</span><b>Qwen3-4B</b></li>
      <li><span><Icon d={ICONS.folder} size={16} />{vi ? 'Thư mục' : 'Folder'}</span><b title={folder?.key}>{folder ? folder.name : '—'}</b></li>
      <li><span><Icon d={ICONS.file} size={16} />{vi ? 'Tài liệu' : 'Documents'}</span><b>{files.length ? `${files.length} ${vi ? 'tệp' : files.length === 1 ? 'file' : 'files'}` : '—'}</b></li>
    </ul>

    <h2 className="shell-label">{vi ? 'NGỮ CẢNH' : 'CONTEXT'}</h2>
    <div className={`side-context tier-${tier}`} title={vi ? 'Ước lượng phần cửa sổ ngữ cảnh của mô hình đã dùng trong phiên này' : 'Estimated share of the model context window used in this session'}>
      <div className="side-context-head"><span>{vi ? 'Đã dùng' : 'Used'}</span><b>{percent}%</b></div>
      <div className="side-meter" role="progressbar" aria-label={vi ? 'Ngữ cảnh đã dùng' : 'Context used'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(percent, 100)}><i style={{ width: `${Math.min(percent, 100)}%` }} /></div>
      <small>{percent > 100 ? (vi ? 'Vượt giới hạn: mô hình có thể quên phần đầu cuộc trò chuyện' : 'Over the limit: the model may forget the start of the chat') : `≈ ${used.toLocaleString(vi ? 'vi-VN' : 'en-US')} / ${CHAT_CONTEXT_TOKENS.toLocaleString(vi ? 'vi-VN' : 'en-US')} token`}</small>
    </div>

    <h2 className="shell-label">{vi ? 'TIẾN TRÌNH' : 'PROGRESS'}</h2>
    <ul className="side-list side-steps">
      {steps.map(step => <li key={step.key}><span title={baseName(step.file)}><i className="side-check" aria-hidden="true">✓</i><span className="side-step-text"><em>{step.label}</em><small>{baseName(step.file)}</small></span></span><b>{step.ms !== undefined ? formatStep(step.ms, locale) : ''}</b></li>)}
      {running && <li className="side-running"><span><span className="chat-dots" aria-hidden="true"><i /><i /><i /></span>{vi ? 'Đang chạy…' : 'Running…'}</span></li>}
      {!steps.length && !running && <li className="side-empty">{vi ? 'Chưa có bước nào.' : 'No steps yet.'}</li>}
    </ul>

    <h2 className="shell-label">{vi ? 'KẾT QUẢ' : 'RESULTS'}</h2>
    <ul className="side-list side-results">
      {verdicts.filter(item => item.verdict).map(({ file, verdict }) => <li key={file}>
        <button type="button" onClick={() => onOpenResults(file)} title={file}><span><strong>{baseName(file)}</strong></span><em className={`side-pill pill-${verdict}`}>{verdictText[verdict!]}</em></button>
      </li>)}
      {(showAll ? spots : spots.slice(0, MAX_SPOTS)).map(spot => <li key={spot.key} className="side-spot">
        <button type="button" onClick={() => onOpenResults(spot.file)}>
          <span>{spot.line ? `${vi ? 'dòng' : 'line'} ${spot.line}` : spot.viewLabel}{spot.ruleId ? ` · ${spot.ruleId}` : spot.basis === 'model' ? ` · ${vi ? 'mô hình' : 'model'}` : ''}</span>
          <small>{spot.text}</small>
        </button>
      </li>)}
      {spots.length > MAX_SPOTS && <li className="side-more"><button type="button" aria-expanded={showAll} onClick={() => setShowAll(value => !value)}>{showAll ? (vi ? 'Thu gọn' : 'Show less') : (vi ? 'Xem thêm' : 'Show more')}</button></li>}
      {!verdicts.some(item => item.verdict) && <li className="side-empty">{vi ? 'Chưa có kết quả.' : 'No results yet.'}</li>}
    </ul>
  </aside>;
}
