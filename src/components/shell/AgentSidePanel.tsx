import { useEffect, useMemo, useState } from 'react';
import { readInfo } from '../../ai/agents/resultsView';
import { buildPipeline, formatStep, runVerdict, suspiciousSpots, type RunVerdict } from '../../ai/agents/agentView';
import { CHAT_CONTEXT_TOKENS, chatTokenParts, fitChat, tokensOf } from '../../ai/agents/askQuestion';
import { EMPTY_SESSION, RECENT, chatInputs, useAgent } from '../../store/useAgent';
import { useProjects } from '../../store/useProjects';
import { useStore } from '../../store/useStore';
import { Icon, ICONS } from './icons';
import { useSmoothNumber } from './useSmoothNumber';

const baseName = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;
const MAX_STEPS = 14, MAX_SPOTS = 5;

/** Thanh bên phải của khung chat: môi trường (Ollama, thư mục, tài liệu), tiến trình các bước đã chạy và kết quả các vị trí đáng ngờ. */
export function AgentSidePanel({ onOpenResults, onOpenStep }: { onOpenResults: (file: string) => void; onOpenStep: (file: string, stage: string) => void }) {
  const locale = useStore(state => state.locale);
  const ollama = useStore(state => state.ollamaStatus);
  const vi = locale === 'vi';
  const projectId = useProjects(state => state.activeId) ?? RECENT;
  const session = useAgent(state => state.sessions[projectId]) ?? EMPTY_SESSION;
  const { files, byFile, running, prompt } = session;
  // Mỗi tài liệu ở Kết quả có mũi tên mở danh sách vị trí đáng ngờ của riêng nó.
  const [openDocs, setOpenDocs] = useState<ReadonlySet<string>>(new Set()), [moreDocs, setMoreDocs] = useState<ReadonlySet<string>>(new Set());
  const flip = (set: ReadonlySet<string>, file: string) => { const next = new Set(set); if (!next.delete(file)) next.add(file); return next; };
  useEffect(() => { void useStore.getState().checkOllamaStatus(); }, []);

  // Tiến trình và Kết quả chỉ hiện lượt quét gần nhất (lượt đầu nếu chưa quét thêm lần nào).
  const lastScan = session.followups.filter(item => item.scan).at(-1)?.scan;
  const latest = useMemo(() => (lastScan ? lastScan.files : files), [lastScan, files]);

  const folder = prompt?.cards.find(card => card.badge === 'THƯ MỤC' || card.badge === 'FOLDER');
  const steps = useMemo(() => latest.flatMap(file => {
    const state = byFile[file], run = state?.run;
    return buildPipeline(state?.steps ?? [], Boolean(run), locale, run ? !run.extractOk : false)
      .filter(stage => stage.status === 'done' && stage.id !== 'conclude')
      .map(stage => ({ key: `${file}:${stage.id}`, label: stage.label, file, ms: stage.id === 'read' ? readInfo(state).ms ?? undefined : stage.ms, stage: stage.id }));
  }).slice(-MAX_STEPS), [latest, byFile, locale]);
  // Vị trí đáng ngờ lấy cho mọi tài liệu trong danh sách Kết quả (không chỉ lượt gần nhất), để mũi tên của tài liệu ở lượt cũ cũng có bằng chứng.
  const spots = useMemo(() => files.flatMap(file => {
    const state = byFile[file];
    return state?.run ? suspiciousSpots(state.run, state.positions, locale).map((spot, index) => ({ ...spot, file, key: `${file}:${index}` })) : [];
  }), [files, byFile, locale]);
  // Ngữ cảnh gửi cho mô hình khi chat (đúng phần sẽ gửi sau khi đã gọt cho vừa) và, tách riêng, khối lượng các bước điều tra đã chạy. Mỗi số chạy dần tới giá trị mới.
  const target = useMemo(() => {
    const fit = fitChat('', chatInputs(session, locale));
    const parts = chatTokenParts(fit);
    const steps = files.reduce((sum, file) => sum + (byFile[file]?.steps ?? []).reduce((inner, step) => inner + tokensOf(`${step.action} ${step.obs ?? ''}`.slice(0, 240).length), 0), 0);
    return { system: parts.system, results: parts.results, history: parts.history, steps, trimmed: fit.droppedTurns > 0 || fit.contextCut };
  }, [session, files, byFile, locale]);
  const smooth = { system: useSmoothNumber(target.system), results: useSmoothNumber(target.results), history: useSmoothNumber(target.history) };
  const stepsTokens = useSmoothNumber(target.steps);
  const used = smooth.system + smooth.results + smooth.history;
  const percent = Math.round(used / CHAT_CONTEXT_TOKENS * 100);
  const tier = percent > 75 ? 3 : percent > 50 ? 2 : percent > 25 ? 1 : 0; // xanh lá → vàng → cam → đỏ
  const fmt = (tokens: number) => Math.round(tokens).toLocaleString(vi ? 'vi-VN' : 'en-US');
  const rows: Array<[keyof typeof smooth, string]> = [['system', vi ? 'Lời hệ thống' : 'System prompt'], ['results', vi ? 'Kết quả quét' : 'Scan results'], ['history', vi ? 'Hỏi đáp' : 'Chat']];
  const [ctxOpen, setCtxOpen] = useState(false), [stepsOpen, setStepsOpen] = useState(true);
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

    <div className={`side-context tier-${tier}`}>
      <button type="button" className="side-context-toggle" aria-expanded={ctxOpen} onClick={() => setCtxOpen(value => !value)}>
        <span className="shell-label">{vi ? 'NGỮ CẢNH' : 'CONTEXT'}</span>
        <span className={`chat-chevron ${ctxOpen ? 'is-open' : ''}`}><Icon d={ICONS.chevron} size={14} /></span>
        <b>{percent}%</b>
        <span className="side-meter side-meter-mini" aria-hidden="true"><i style={{ width: `${Math.min(100, percent)}%` }} /></span>
      </button>
      {ctxOpen && <div className="side-context-body">
        <div className="side-context-head"><strong>{percent}% {vi ? 'đã dùng' : 'used'}</strong><span>{fmt(used)} / {fmt(CHAT_CONTEXT_TOKENS)} token</span></div>
        <div className="side-meter side-meter-stack" role="progressbar" aria-label={vi ? 'Ngữ cảnh đã dùng' : 'Context used'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(percent, 100)}>
          {rows.map(([id]) => <i key={id} className={`seg-${id}`} style={{ width: `${smooth[id] / CHAT_CONTEXT_TOKENS * 100}%` }} />)}
        </div>
        <p>{vi ? 'Phần gửi cho mô hình khi chat (ước lượng).' : 'What is sent to the model when you chat (estimated).'}</p>
        {target.trimmed && <p className="side-context-warn">{vi ? 'Đã bỏ bớt lượt hỏi đáp cũ để vừa cửa sổ.' : 'Oldest chat turns were dropped to fit.'}</p>}
        <ul className="side-context-list">
          {rows.map(([id, label]) => <li key={id}><i className={`seg-${id}`} aria-hidden="true" /><span>{label}</span><em>{fmt(smooth[id])}</em><b>{(smooth[id] / CHAT_CONTEXT_TOKENS * 100).toFixed(1)}%</b></li>)}
          <li className="is-free"><i aria-hidden="true" /><span>{vi ? 'Còn trống' : 'Free space'}</span><em>{fmt(Math.max(0, CHAT_CONTEXT_TOKENS - used))}</em><b>{Math.max(0, 100 - used / CHAT_CONTEXT_TOKENS * 100).toFixed(1)}%</b></li>
        </ul>
        <div className="side-context-steps"><span>{vi ? 'Bước điều tra' : 'Investigation steps'}</span><em>{fmt(stepsTokens)} token</em><small>{vi ? 'Tính riêng, không nằm trong phần trăm.' : 'Counted separately, not in the percentage.'}</small></div>
      </div>}
    </div>

    <div className="side-context side-progress">
      <button type="button" className="side-context-toggle" aria-expanded={stepsOpen} onClick={() => setStepsOpen(value => !value)}>
        <span className="shell-label">{vi ? 'TIẾN TRÌNH' : 'PROGRESS'}</span>
        <span className={`chat-chevron ${stepsOpen ? 'is-open' : ''}`}><Icon d={ICONS.chevron} size={14} /></span>
      </button>
      {stepsOpen && <ul className="side-list side-steps side-results">
      {steps.map(step => <li key={step.key}>
        <button type="button" onClick={() => onOpenStep(step.file, step.stage)} title={vi ? 'Xem chi tiết bước trong khung chat' : 'Show this step in the chat'}>
          <span title={baseName(step.file)}><i className="side-check" aria-hidden="true">✓</i><span className="side-step-text"><em>{step.label}</em><small>{baseName(step.file)}</small></span></span><b>{step.ms !== undefined ? formatStep(step.ms, locale) : ''}</b>
        </button>
      </li>)}
      {running && <li className="side-running"><span><span className="chat-dots" aria-hidden="true"><i /><i /><i /></span>{vi ? 'Đang chạy…' : 'Running…'}</span></li>}
      {!steps.length && !running && <li className="side-empty">{vi ? 'Chưa có bước nào.' : 'No steps yet.'}</li>}
      </ul>}
    </div>

    <h2 className="shell-label">{vi ? 'KẾT QUẢ' : 'RESULTS'}</h2>
    <ul className="side-list side-results">
      {verdicts.filter(item => item.verdict).map(({ file, verdict }) => {
        const own = spots.filter(spot => spot.file === file), isOpen = openDocs.has(file), all = moreDocs.has(file), error = byFile[file]?.run?.error;
        return <li key={file} className="side-doc">
          <div className="side-doc-row">
            <button type="button" onClick={() => onOpenResults(file)} title={file}><span><strong>{baseName(file)}</strong></span><em className={`side-pill pill-${verdict}`}>{verdictText[verdict!]}</em></button>
            <button type="button" className="side-doc-toggle" aria-expanded={isOpen} onClick={() => setOpenDocs(set => flip(set, file))}
              aria-label={`${isOpen ? (vi ? 'Ẩn' : 'Hide') : (vi ? 'Xem' : 'Show')} ${vi ? 'lỗi của' : 'issues in'} ${baseName(file)}`} title={isOpen ? (vi ? 'Ẩn chi tiết' : 'Hide details') : (vi ? 'Xem chi tiết' : 'Show details')}>
              <span className={`chat-chevron ${isOpen ? 'is-open' : ''}`}><Icon d={ICONS.chevron} size={14} /></span></button>
          </div>
          {isOpen && <ul className="side-doc-spots">
            {(all ? own : own.slice(0, MAX_SPOTS)).map(spot => <li key={spot.key} className="side-spot">
              <button type="button" onClick={() => onOpenResults(spot.file)}>
                <span>{spot.line ? `${vi ? 'dòng' : 'line'} ${spot.line}` : spot.viewLabel}{spot.ruleId ? ` · ${spot.ruleId}` : spot.basis === 'model' ? ` · ${vi ? 'mô hình' : 'model'}` : ''}</span>
                <small>{spot.text}</small>
              </button>
            </li>)}
            {own.length > MAX_SPOTS && <li className="side-more"><button type="button" aria-expanded={all} onClick={() => setMoreDocs(set => flip(set, file))}>{all ? (vi ? 'Thu gọn' : 'Show less') : (vi ? 'Xem thêm' : 'Show more')}</button></li>}
            {!own.length && <li className="side-empty">{error || (vi ? 'Không có vị trí đáng ngờ.' : 'No suspicious spots.')}</li>}
          </ul>}
        </li>;
      })}
      {!verdicts.some(item => item.verdict) && <li className="side-empty">{vi ? 'Chưa có kết quả.' : 'No results yet.'}</li>}
    </ul>
  </aside>;
}
