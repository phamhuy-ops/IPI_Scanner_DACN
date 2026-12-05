import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { runVerdict } from '../../ai/agents/agentView';
import { EMPTY_SESSION, useAgent } from '../../store/useAgent';
import { useProjects } from '../../store/useProjects';
import { useStore } from '../../store/useStore';
import { AgentDashboard } from '../AgentDashboard';
import { ProjectPicker } from '../ProjectPicker';
import { AgentHome } from './AgentHome';

const baseName = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;

type Tab = 'scan' | 'results';

/** Khung chính kiểu chatbot: thanh tiêu đề tự vẽ, thanh bên, hai tab (Quét tài liệu / Kết quả quét). */
export function AgentShell({ actions }: { actions: ReactNode }) {
  const locale = useStore(state => state.locale);
  const vi = locale === 'vi';
  const projectId = useProjects(state => state.activeId) ?? '';
  const session = useAgent(state => state.sessions[projectId]) ?? EMPTY_SESSION;
  const [tab, setTab] = useState<Tab>('scan');
  const [showProjects, setShowProjects] = useState(false);

  useEffect(() => { if (session.running) setTab('results'); }, [session.running]);

  const recent = useMemo(() => session.files.slice(0, 8).map(file => {
    const run = session.byFile[file]?.run;
    const verdict = run ? runVerdict(run, locale) : session.running ? 'running' : 'pending';
    return { file, verdict };
  }), [session, locale]);
  const verdictText: Record<string, string> = vi
    ? { block: 'Phát hiện chỉ dẫn đáng ngờ', review: 'Cần xem xét', allow: 'Không phát hiện', error: 'Không đọc được', running: 'Đang điều tra', pending: 'Đang chờ' }
    : { block: 'Suspicious instruction found', review: 'Needs review', allow: 'Nothing found', error: 'Could not read', running: 'Investigating', pending: 'Queued' };
  const soon = vi ? 'Sắp có' : 'Soon';
  const newScan = () => { if (projectId) useAgent.getState().reset(projectId); setTab('scan'); };

  return <div className="agent-shell">
    <header className="shell-titlebar">
      <div className="shell-brand"><img src="./app-icon.png" alt="" aria-hidden="true" /><strong>SENTINEL</strong></div>
      <div className="shell-tabs" role="tablist" aria-label={vi ? 'Màn hình' : 'Screens'}>
        <button type="button" role="tab" aria-selected={tab === 'scan'} className={tab === 'scan' ? 'active' : ''} onClick={() => setTab('scan')}>{vi ? 'Quét tài liệu' : 'Scan'}</button>
        <button type="button" role="tab" aria-selected={tab === 'results'} className={tab === 'results' ? 'active' : ''} onClick={() => setTab('results')}>{vi ? 'Kết quả quét' : 'Results'}</button>
      </div>
      {actions}
    </header>
    <div className="shell-body">
      <aside className="shell-sidebar" aria-label={vi ? 'Điều hướng' : 'Navigation'}>
        <nav className="shell-nav">
          <button type="button" onClick={newScan} disabled={session.running}><b aria-hidden="true">+</b>{vi ? 'Lần quét mới' : 'New scan'}</button>
          <button type="button" disabled title={soon}><b aria-hidden="true">⌕</b>{vi ? 'Tìm kiếm tài liệu' : 'Search documents'}<small>{soon}</small></button>
          <button type="button" disabled title={soon}><b aria-hidden="true">≡</b>{vi ? 'Tùy chỉnh bộ lọc' : 'Filter options'}<small>{soon}</small></button>
        </nav>
        <nav className="shell-nav shell-nav-main">
          <button type="button" className={tab === 'scan' ? 'active' : ''} onClick={() => setTab('scan')}><b aria-hidden="true">◎</b>{vi ? 'Điều tra tài liệu' : 'Investigate'}</button>
          <button type="button" className={showProjects ? 'active' : ''} aria-expanded={showProjects} onClick={() => setShowProjects(value => !value)}><b aria-hidden="true">▤</b>{vi ? 'Dự án đã lưu' : 'Saved projects'}</button>
          {showProjects && <div className="shell-projects"><ProjectPicker /></div>}
          <button type="button" disabled title={soon}><b aria-hidden="true">↺</b>{vi ? 'Lịch sử quét' : 'Scan history'}<small>{soon}</small></button>
        </nav>
        <h2 className="shell-label">{vi ? 'GẦN ĐÂY' : 'RECENT'}</h2>
        <ul className="shell-recent">{recent.length ? recent.map(({ file, verdict }) => <li key={file}>
          <button type="button" onClick={() => { useAgent.getState().setFocus(projectId, file); setTab('results'); }}>
            <span><strong title={file}>{baseName(file)}</strong><small>{verdictText[verdict]}</small></span><i className={`dot dot-${verdict}`} aria-hidden="true" />
          </button>
        </li>) : <li className="shell-empty">{vi ? 'Chưa có lượt điều tra nào.' : 'No investigations yet.'}</li>}</ul>
        <div className="shell-sidebar-foot">
          <span>Agent ReAct · Qwen3-4B · K = 16</span>
          <button type="button" className="shell-link" disabled={session.running} onClick={() => useStore.setState({ scanMode: 'classic' })}>{vi ? 'Dùng luồng cũ (Detector + Verifier)' : 'Use the classic flow (Detector + Verifier)'}</button>
        </div>
      </aside>
      <main className="shell-main">{tab === 'scan' ? <AgentHome /> : <div className="shell-results"><AgentDashboard /></div>}</main>
    </div>
  </div>;
}
