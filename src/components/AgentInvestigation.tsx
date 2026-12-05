import { useEffect, useState } from 'react';
import { actionLabel, explainAgentRun } from '../ai/agents/agentInvestigation';
import { useStore } from '../store/useStore';
import type { AgentRun, AgentStep } from '../types';

type FileState = { steps: AgentStep[]; run?: AgentRun };
const name = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;

/** Chế độ quét bằng agent ReAct (tùy chọn, bên cạnh luồng quét cũ): điều tra từng tài liệu, hiện bước và lý do chặn. */
export function AgentInvestigation() {
  const locale = useStore(state => state.locale);
  const vi = locale === 'vi';
  const [files, setFiles] = useState<string[]>([]);
  const [byFile, setByFile] = useState<Record<string, FileState>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const api = window.owaspWorkbench;

  useEffect(() => api?.onAgentEvent?.((channel, data) => {
    if (channel === 'agent:files') setFiles(data as string[]);
    else if (channel === 'agent:step') {
      const { file, step } = data as { file: string; step: AgentStep };
      setByFile(prev => ({ ...prev, [file]: { ...prev[file], steps: [...(prev[file]?.steps ?? []), step] } }));
    } else {
      const { file, row } = data as { file: string; row: AgentRun };
      setByFile(prev => ({ ...prev, [file]: { steps: prev[file]?.steps ?? [], run: row } }));
    }
  }), [api]);
  if (!api?.agentScan) return null;

  const start = async (kind: 'files' | 'folder') => {
    const picked = kind === 'files' ? await api.pickFiles() : await api.pickFolder();
    const target = kind === 'files' ? { filePaths: (picked as { filePaths?: string[] }).filePaths } : { folderPath: (picked as { folderPath?: string }).folderPath };
    if (!picked.ok || (!target.filePaths?.length && !target.folderPath)) return;
    setFiles([]); setByFile({}); setError(''); setBusy(true);
    try {
      const result = await api.agentScan!(target);
      if (!result.ok) setError(result.error || (vi ? 'Agent gặp lỗi.' : 'Agent failed.'));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally { setBusy(false); }
  };

  const outcomes = files.map(file => (byFile[file]?.run ? explainAgentRun(byFile[file].run!, locale) : null));
  const count = (verdict: string) => outcomes.filter(outcome => outcome?.verdict === verdict).length;
  const done = outcomes.filter(Boolean).length;

  return <section className="copilot-step-card" aria-label={vi ? 'Quét bằng agent' : 'Agent scan'}>
    <div className="copilot-card-head"><div>
      <span className="copilot-card-step-badge badge-check">AGENT ReAct</span>
      <h3 className="copilot-card-title" style={{ marginTop: 4 }}>{vi ? 'Quét bằng agent (tùy chọn)' : 'Scan with the agent (optional)'}</h3>
    </div></div>
    <div className="copilot-explain-box">{vi
      ? 'Agent chạy từng công cụ (văn bản ẩn, Base64, luật lọc, hỏi mô hình) trên mỗi tài liệu, rồi chặn hoặc cho qua kèm lý do. Luồng quét cũ vẫn là mặc định; chế độ này chưa có kiểm chứng độc lập cho PDF, DOCX và tiếng Việt.'
      : 'The agent runs each tool (hidden text, Base64, rules, model question) on every document, then blocks or allows with reasons. The classic scan stays the default; this mode has no independent validation yet for PDF, DOCX or Vietnamese.'}</div>
    <div className="scan-source-actions">
      <button type="button" className="btn-primary" disabled={busy} onClick={() => void start('files')}>{vi ? 'Chọn tài liệu' : 'Pick documents'}</button>
      <button type="button" className="btn-browse" disabled={busy} onClick={() => void start('folder')}>{vi ? 'Chọn thư mục' : 'Pick a folder'}</button>
      {busy && <button type="button" className="btn-header" onClick={() => void api.stopScan()}>{vi ? 'Dừng' : 'Stop'}</button>}
    </div>
    {files.length > 0 && <>
      <p className="ipi-finding-loc" role="status">{vi
        ? `Đã xong ${done}/${files.length} · chặn ${count('block')} · cho qua ${count('allow')} · lỗi ${count('error')}`
        : `Done ${done}/${files.length} · blocked ${count('block')} · allowed ${count('allow')} · errors ${count('error')}`}</p>
      <ul className="ipi-finding-list">{files.map((file, index) => {
        const outcome = outcomes[index];
        const state = byFile[file];
        const label = !outcome ? (vi ? 'đang chờ' : 'pending') : outcome.verdict === 'block' ? (vi ? 'CHẶN' : 'BLOCKED') : outcome.verdict === 'allow' ? (vi ? 'CHO QUA' : 'ALLOWED') : (vi ? 'LỖI' : 'ERROR');
        const tone = !outcome ? '' : outcome.verdict === 'block' ? 'severity-high' : outcome.verdict === 'allow' ? 'severity-low' : 'severity-medium';
        return <li key={file} className={`ipi-finding-item ${tone}`}>
          <details>
            <summary><strong>{name(file)}</strong> · {label}{state?.run && <small> · {state.run.ms} ms</small>}</summary>
            <p className="ipi-finding-loc">{file}</p>
            {state?.steps?.length ? <ol className="ipi-verdict-list">{state.steps.map(step => <li key={step.n}>
              <strong>{step.n}. {actionLabel(step.action, locale)}</strong>{step.obs && <> — {step.obs}</>} <small>({step.ms} ms)</small>
            </li>)}</ol> : null}
            {outcome && <ul className="ipi-verdict-list">{outcome.reasons.map((reason, i) => <li key={i}>{reason}</li>)}</ul>}
          </details>
        </li>;
      })}</ul>
      <small>{vi ? 'Kết luận dựa trên mô hình 4B nên có thể sai; chưa phải bằng chứng độc lập.' : 'The verdict relies on a 4B model and can be wrong.'}</small>
    </>}
    {error && <div className="error-bar" role="alert">{error}</div>}
  </section>;
}
