import { formatDuration, runVerdict, totals } from '../ai/agents/agentView';
import { EMPTY_SESSION, useAgent } from '../store/useAgent';
import { useProjects } from '../store/useProjects';
import { useStore } from '../store/useStore';

const AGENT_MODEL = 'qwen3:4b-instruct-2507-q4_K_M';
const baseName = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;

/** Ô "Lần quét gần nhất" khi quét bằng agent: cùng bố cục với luồng cũ, số liệu lấy từ phiên agent của project. */
export function LatestAgentScan() {
  const locale = useStore(state => state.locale);
  const vi = locale === 'vi';
  const projectId = useProjects(state => state.activeId) ?? '';
  const session = useAgent(state => state.sessions[projectId]) ?? EMPTY_SESSION;
  const { files, byFile } = session;
  const summary = totals(files, Object.fromEntries(files.map(file => [file, byFile[file]?.run])), locale);
  const idle = !files.length && !session.running;
  const label = idle ? (vi ? 'Project chưa có kết quả' : 'No scan results yet')
    : session.running ? (vi ? 'Đang điều tra tài liệu' : 'Investigating documents')
      : summary.block ? (vi ? `${summary.block} tệp nguy hiểm` : `${summary.block} dangerous`)
        : summary.review ? (vi ? 'Cần xem xét' : 'Needs review')
          : summary.error ? (vi ? 'Có tệp lỗi' : 'Some files failed') : (vi ? 'Không phát hiện' : 'Nothing found');
  const tone = idle ? 'idle' : session.running ? 'running' : summary.block ? 'ipi_detected' : summary.review || summary.error ? 'needs_review' : 'not_detected';
  const first = files[0] ? `${baseName(files[0])}${files.length > 1 ? ` (+${files.length - 1})` : ''}` : '—';
  const spots = files.reduce((count, file) => count + (byFile[file]?.run?.flagged ? byFile[file]!.run!.evidence.length : 0), 0);
  const time = session.startedAt ? (session.finishedAt ?? Date.now()) - session.startedAt : null;
  return <section className="section latest-scan" aria-labelledby="latest-agent-title">
    <header className="latest-scan-heading">
      <h3 id="latest-agent-title" className="section-label">{vi ? 'Lần quét gần nhất' : 'Latest scan'}</h3>
      {session.startedAt && <time dateTime={new Date(session.startedAt).toISOString()}>{new Intl.DateTimeFormat(vi ? 'vi-VN' : 'en-GB', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric', hour12: false }).format(session.startedAt)}</time>}
    </header>
    <div className="latest-scan-grid">
      <div className={`latest-scan-tile latest-scan-verdict-tile latest-scan-${tone}`}>
        <strong className="latest-scan-source-name" title={files.join('\n')}>{idle ? '—' : first}</strong>
        <div className="latest-scan-summary-details">
          <span>{vi ? 'Tệp đã xử lý:' : 'Files processed:'} <strong>{idle ? '—' : `${summary.done}/${summary.total}`}</strong></span>
          <div className="latest-scan-status latest-scan-status-row" role="status"><span>{vi ? 'Trạng thái:' : 'Status:'}</span><strong>{label}</strong></div>
          <span>{vi ? 'Tệp lỗi:' : 'Failed files:'} <strong>{idle ? '—' : summary.error}</strong></span>
          <span>{vi ? 'Vị trí đáng ngờ:' : 'Suspicious spots:'} <strong>{idle ? '—' : spots}</strong></span>
        </div>
      </div>
      <div className="latest-scan-tile latest-scan-agent-tile latest-scan-detector-tile">
        <div className="latest-scan-agent-heading"><span className="latest-scan-tile-label">Agent ReAct</span><strong className="latest-scan-agent-model" title={AGENT_MODEL}>{AGENT_MODEL}</strong></div>
        <dl className="latest-scan-agent-details">
          <div><dt>{vi ? 'Số câu tối đa' : 'Max sentences'}</dt><dd>K = 16</dd></div>
          <div><dt>{vi ? 'Gắn cờ' : 'Flagged'}</dt><dd>{idle ? '—' : files.filter(file => byFile[file]?.run && runVerdict(byFile[file]!.run!, locale) === 'block').length}</dd></div>
        </dl>
      </div>
      <div className="latest-scan-tile latest-scan-agent-tile latest-scan-verifier-tile">
        <div className="latest-scan-agent-heading"><span className="latest-scan-tile-label">{vi ? 'Thời gian' : 'Time'}</span><strong className="latest-scan-agent-model">{time !== null ? formatDuration(time, locale) : '—'}</strong></div>
        <dl className="latest-scan-agent-details">
          <div><dt>{vi ? 'Trung bình' : 'Average'}</dt><dd>{summary.done ? `${formatDuration(summary.avgMs, locale)}/${vi ? 'tệp' : 'file'}` : '—'}</dd></div>
          <div><dt>{vi ? 'An toàn' : 'Safe'}</dt><dd>{idle ? '—' : summary.allow}</dd></div>
        </dl>
      </div>
    </div>
  </section>;
}
