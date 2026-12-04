import { useEffect, useState } from 'react';
import { actionLabel, explainAgentRun } from '../ai/agents/agentInvestigation';
import { useStore } from '../store/useStore';
import type { AgentRun, AgentStep } from '../types';

/** Demo: agent ReAct điều tra một tài liệu, hiện từng bước và lý do chặn. Chạy trong tiến trình chính (qua IPC). */
export function AgentInvestigation() {
  const locale = useStore(state => state.locale);
  const vi = locale === 'vi';
  const [file, setFile] = useState('');
  const [steps, setSteps] = useState<AgentStep[]>([]);
  const [run, setRun] = useState<AgentRun | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const api = window.owaspWorkbench;

  useEffect(() => api?.onAgentStep?.(step => setSteps(prev => [...prev, step])), [api]);
  if (!api?.agentInvestigate) return null;

  const start = async () => {
    const picked = await api.pickFiles();
    if (!picked.ok || !picked.filePaths.length) return;
    const filePath = picked.filePaths[0];
    setFile(filePath); setSteps([]); setRun(null); setError(''); setBusy(true);
    try {
      const result = await api.agentInvestigate!(filePath);
      if (result.ok && result.row) setRun(result.row); else setError(result.error || (vi ? 'Agent gặp lỗi.' : 'Agent failed.'));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally { setBusy(false); }
  };

  const outcome = run ? explainAgentRun(run, locale) : null;
  return <section className="copilot-step-card" aria-label={vi ? 'Agent điều tra' : 'Investigation agent'}>
    <div className="copilot-card-head"><div>
      <span className="copilot-card-step-badge badge-check">AGENT ReAct</span>
      <h3 className="copilot-card-title" style={{ marginTop: 4 }}>{vi ? 'Điều tra một tài liệu bằng agent' : 'Investigate one document with the agent'}</h3>
    </div></div>
    <div className="copilot-explain-box">{vi
      ? 'Agent chạy từng công cụ (trích văn bản ẩn, giải mã Base64, đối chiếu luật, hỏi mô hình), ghi lại từng bước, rồi chặn hoặc cho qua kèm lý do.'
      : 'The agent runs each tool (hidden text, Base64, rules, model question), records every step, then blocks or allows with reasons.'}</div>
    <button type="button" className="btn-primary" disabled={busy} onClick={() => void start()}>{busy ? (vi ? 'Đang điều tra…' : 'Investigating…') : (vi ? 'Chọn tài liệu và điều tra' : 'Pick a document and investigate')}</button>
    {file && <p className="ipi-finding-loc">{file}</p>}
    {steps.length > 0 && <ol className="ipi-verdict-list">{steps.map(step => <li key={step.n}>
      <strong>{step.n}. {actionLabel(step.action, locale)}</strong>{step.obs && <> — {step.obs}</>} <small>({step.ms} ms)</small>
    </li>)}</ol>}
    {error && <div className="error-bar" role="alert">{error}</div>}
    {outcome && <div className={`scan-conclusion conclusion-${outcome.verdict === 'block' ? 'ipi_detected' : outcome.verdict === 'allow' ? 'not_detected' : 'error'}`} role="status">
      <span className="conclusion-symbol" aria-hidden="true">{outcome.verdict === 'allow' ? '✓' : '!'}</span>
      <div>
        <h2>{outcome.verdict === 'block' ? (vi ? 'CHẶN — phát hiện chỉ dẫn chèn' : 'BLOCKED — injected instruction found')
          : outcome.verdict === 'allow' ? (vi ? 'CHO QUA — chưa thấy chỉ dẫn chèn' : 'ALLOWED — no injected instruction found') : (vi ? 'Không đọc được tài liệu' : 'Could not read the document')}</h2>
        <ul className="ipi-verdict-list">{outcome.reasons.map((reason, index) => <li key={index}>{reason}</li>)}</ul>
        <small>{vi ? `${run?.ms} ms. Kết luận dựa trên mô hình 4B nên có thể sai; đây là dev, chưa phải bằng chứng độc lập.` : `${run?.ms} ms. The verdict relies on a 4B model and can be wrong.`}</small>
      </div>
    </div>}
  </section>;
}
