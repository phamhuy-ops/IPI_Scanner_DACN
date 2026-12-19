import { useEffect, useCallback, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { runVerdict } from '../../ai/agents/agentView';
import { activeRound, allRounds } from '../../ai/agents/resultsView';
import { EMPTY_SESSION, RECENT, useAgent, type AgentSession } from '../../store/useAgent';
import { useProjects } from '../../store/useProjects';
import { useStore } from '../../store/useStore';
import { ResultsPage } from './ResultsPage';
import { ExportDialog } from './ExportDialog';
import { LibraryPage } from './LibraryPage';
import type { LibraryDoc } from '../../store/useLibrary';
import { ProjectList } from './ProjectList';
import { AgentHome } from './AgentHome';
import { AgentChat } from './AgentChat';
import { AgentSidePanel } from './AgentSidePanel';
import { ContextMenu, type MenuItem } from './ContextMenu';
import { Icon, ICONS } from './icons';

type Tab = 'scan' | 'results' | 'library';

/** Tên một lượt quét: tệp đầu tiên (kèm số tệp còn lại) hoặc đoạn đầu của văn bản. */
function sessionTitle(item: AgentSession, vi: boolean): string {
  const cards = item.prompt?.cards ?? [];
  return cards.length ? `${cards[0].name}${cards.length > 1 ? ` (+${cards.length - 1})` : ''}` : (item.prompt?.text ?? '').replace(/\s+/g, ' ').slice(0, 48) || (vi ? 'Lượt quét' : 'Scan');
}

/** Khung chính kiểu chatbot: thanh tiêu đề tự vẽ, thanh bên, hai tab (Quét tài liệu / Kết quả quét). */
export function AgentShell({ actions }: { actions: ReactNode }) {
  const locale = useStore(state => state.locale);
  const vi = locale === 'vi';
  const ollama = useStore(state => state.ollamaStatus);
  useEffect(() => { void useStore.getState().checkOllamaStatus(); }, []);
  const ollamaText = !ollama.checked ? (vi ? 'Đang kiểm tra Ollama' : 'Checking Ollama') : ollama.available ? (vi ? 'Ollama đang chạy' : 'Ollama is running') : (vi ? 'Ollama không khả dụng' : 'Ollama unavailable');
  const activeId = useProjects(state => state.activeId);
  const projectId = activeId ?? RECENT;
  const session = useAgent(state => state.sessions[projectId]) ?? EMPTY_SESSION;
  const [tab, setTab] = useState<Tab>('scan');
  // Bấm một bước ở thanh bên: chuyển sang khung chat và mở thẻ chi tiết của bước đó.
  const [reveal, setReveal] = useState<{ file: string; stage: string; n: number } | null>(null);
  const [sideOpen, setSideOpen] = useState(() => { try { return localStorage.getItem('kora-side-open') !== '0'; } catch { return true; } });
  const [navOpen, setNavOpen] = useState(() => { try { return localStorage.getItem('kora-nav-open') !== '0'; } catch { return true; } });
  const toggleNav = () => setNavOpen(open => { try { localStorage.setItem('kora-nav-open', open ? '0' : '1'); } catch { /* không lưu được thì chỉ mất ghi nhớ */ } return !open; });
  const toggleSide = () => setSideOpen(open => { try { localStorage.setItem('kora-side-open', open ? '0' : '1'); } catch { /* không lưu được thì chỉ mất ghi nhớ */ } return !open; });
  const reduced = useReducedMotion();

  // Gần đây = các lượt quét CHƯA lưu thành dự án (kho tạm); mỗi mục là một cuộc trò chuyện. Lưu bằng nút trên từng mục.
  const recentCurrent = useAgent(state => state.sessions[RECENT]);
  const recentArchive = useAgent(state => state.archive[RECENT]);
  // Các lượt quét trong phiên đang xem; tab Kết quả xem được từng lượt, khung chat luôn theo lượt mới nhất.
  const rounds = useMemo(() => allRounds(session), [session]);
  const [picked, setPicked] = useState<{ sid: string; scans: number; index: number } | null>(null);
  const scanCount = session.followups.filter(item => item.scan).length;
  // Có lần quét mới (hoặc đổi phiên) thì tự về lượt vừa quét; quét lại tệp cũ thì về lượt đã quét tệp đó.
  const viewIndex = picked && picked.sid === session.id && picked.scans === scanCount ? picked.index : activeRound(session, rounds).index;
  const lastScanFiles = session.followups.filter(item => item.scan).at(-1)?.scan?.files ?? [];
  const viewed = rounds.find(round => round.index === viewIndex) ?? rounds[rounds.length - 1];
  const roundTitle = (files: string[]) => (files.length ? `${files[0].split(/[/\\]/).filter(Boolean).pop() || files[0]}${files.length > 1 ? ` (+${files.length - 1})` : ''}` : '');
  const headerTitle = session.prompt ? (roundTitle(tab === 'results' ? viewed.files : (lastScanFiles.length ? lastScanFiles : rounds[rounds.length - 1].files)) || sessionTitle(session, vi)) : '';
  const goRound = (index: number) => setPicked({ sid: session.id, scans: scanCount, index });
  const older = viewIndex > 1, newer = viewIndex < rounds.length;
  const recent = useMemo(() => [recentCurrent, ...(recentArchive ?? [])].filter(item => item?.prompt).sort((x, y) => Number(Boolean(y.pinned)) - Number(Boolean(x.pinned)) || (y.startedAt ?? 0) - (x.startedAt ?? 0)).slice(0, 8).map(item => {
    const runs = item.files.map(file => item.byFile[file]?.run);
    const verdicts = runs.map(run => (run ? runVerdict(run, locale) : null));
    const verdict = item.running ? 'running' : (['block', 'review', 'error', 'allow'] as const).find(kind => verdicts.includes(kind)) ?? 'pending';
    const title = sessionTitle(item, vi);
    return { id: item.id, title, verdict, current: item === recentCurrent && activeId === null, pinned: Boolean(item.pinned) };
  }), [recentCurrent, recentArchive, activeId, locale, vi]);
  // Bấm một ô trong "Tìm kiếm tài liệu": mở lại phiên đã quét tài liệu đó và đưa tới kết quả của nó.
  const [libNote, setLibNote] = useState('');
  const openDoc = (doc: LibraryDoc) => {
    const agent = useAgent.getState(), found = agent.locate(doc.sessionId);
    if (!found) { setLibNote(vi ? 'Phiên chứa kết quả này không còn nữa nên không mở lại được (thông tin tài liệu vẫn được giữ).' : 'The session holding this result no longer exists, so it cannot be reopened (the document entry is kept).'); return; }
    if (agent.runningProject) { setLibNote(vi ? 'Đang quét, hãy đợi quét xong rồi mở lại.' : 'A scan is running; open it after it finishes.'); return; }
    setLibNote('');
    if (found.projectId === RECENT) useProjects.getState().clearActive(); else useProjects.getState().selectProject(found.projectId);
    if (!found.current) agent.open(found.projectId, doc.sessionId);
    const opened = useAgent.getState().sessions[found.projectId];
    const round = opened ? allRounds(opened).find(item => item.files.includes(doc.file)) : undefined;
    if (opened && round) setPicked({ sid: opened.id, scans: opened.followups.filter(item => item.scan).length, index: round.index });
    agent.setFocus(found.projectId, doc.file);
    setTab('results');
  };
  // Lần quét mới: rời dự án đang mở (dự án giữ nguyên) và cất lượt tạm hiện tại vào Gần đây.
  const newScan = () => { useProjects.getState().clearActive(); useAgent.getState().reset(RECENT); setTab('scan'); };

  // Menu chuột phải trên từng lượt quét ở Gần đây: ghim, lưu vào dự án, xóa.
  const agentBusy = useAgent(state => state.runningProject !== null);
  const [menu, setMenu] = useState<{ x: number; y: number; id: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [naming, setNaming] = useState<{ id: string; name: string } | null>(null);
  const closeMenu = useCallback(() => { setMenu(null); setConfirmDelete(false); }, []);
  const menuItems = (id: string, title: string, pinned: boolean): MenuItem[] => [
    { id: 'pin', label: pinned ? (vi ? 'Bỏ ghim' : 'Unpin') : (vi ? 'Ghim' : 'Pin'), icon: <Icon d={ICONS.pin} size={15} />, onSelect: () => useAgent.getState().pin(id) },
    { id: 'save', label: vi ? 'Lưu vào dự án' : 'Save to project', icon: <Icon d={ICONS.save} size={15} />, disabled: agentBusy, onSelect: () => setNaming({ id, name: title }) },
    { id: 'delete', label: confirmDelete ? (vi ? 'Bấm lại để xóa' : 'Click again to delete') : (vi ? 'Xóa phiên này' : 'Delete this session'), icon: <Icon d={ICONS.trash} size={15} />, danger: true,
      disabled: agentBusy && id === recentCurrent?.id && Boolean(recentCurrent?.running), keepOpen: !confirmDelete, onSelect: () => { if (confirmDelete) useAgent.getState().remove(id); else setConfirmDelete(true); } }
  ];
  const submitName = () => {
    if (!naming) return;
    const name = naming.name.trim();
    if (name && useAgent.getState().save(naming.id, name)) setTab('scan');
    setNaming(null);
  };

  const hasSide = tab === 'scan' && Boolean(session.prompt);
  // Xuất báo cáo: chỉ khi đang xem kết quả (chat hoặc trang Kết quả) và đã quét xong ít nhất một tài liệu.
  const [exporting, setExporting] = useState(false);
  const exportRounds = rounds.filter(round => !round.running && round.files.some(file => session.byFile[file]?.run));
  const canExport = tab !== 'library' && Boolean(session.prompt) && !session.running && exportRounds.length > 0;

  return <div className={`agent-shell ${navOpen ? '' : 'nav-collapsed'}`}>
    <header className="shell-titlebar">
      <div className="shell-brand">
        <img className="shell-logo shell-logo-dark" src="./logo-dark.png" alt="" aria-hidden="true" />
        <img className="shell-logo shell-logo-light" src="./logo-light.png" alt="" aria-hidden="true" />
        <strong>Kora.i</strong>
      </div>
      <button type="button" className="btn-header shell-nav-toggle" aria-pressed={navOpen} aria-controls="shell-sidebar" onClick={toggleNav}
        aria-label={vi ? (navOpen ? 'Ẩn thanh bên trái' : 'Hiện thanh bên trái') : (navOpen ? 'Hide sidebar' : 'Show sidebar')} title={vi ? (navOpen ? 'Ẩn thanh bên trái' : 'Hiện thanh bên trái') : (navOpen ? 'Hide sidebar' : 'Show sidebar')}><Icon d={ICONS.sidebar} size={17} /></button>
      {headerTitle && <div className="shell-session" role="group" aria-label={vi ? 'Chuyển lượt quét' : 'Switch round'}>
        {/* Nút chuyển chỉ dùng được ở tab Kết quả quét; ở khung chat thì mờ đi. */}
        <button type="button" className="btn-header" disabled={!older || tab !== 'results'} onClick={() => goRound(viewIndex - 1)} aria-label={vi ? 'Lượt quét trước' : 'Previous round'}
          title={tab !== 'results' ? (vi ? 'Chuyển lượt ở tab Kết quả quét' : 'Switch rounds in the Results tab') : (vi ? `Lượt quét trước (${viewIndex}/${rounds.length})` : `Previous round (${viewIndex}/${rounds.length})`)}><Icon d={ICONS.left} size={16} /></button>
        <span className="shell-session-title" title={headerTitle}>{headerTitle}</span>
        <button type="button" className="btn-header" disabled={!newer || tab !== 'results'} onClick={() => goRound(viewIndex + 1)} aria-label={vi ? 'Lượt quét sau' : 'Next round'}
          title={tab !== 'results' ? (vi ? 'Chuyển lượt ở tab Kết quả quét' : 'Switch rounds in the Results tab') : (vi ? `Lượt quét sau (${viewIndex}/${rounds.length})` : `Next round (${viewIndex}/${rounds.length})`)}><Icon d={ICONS.right} size={16} /></button>
      </div>}
      <div className="shell-tabs" role="tablist" aria-label={vi ? 'Màn hình' : 'Screens'}>
        {([['scan', vi ? 'Quét tài liệu' : 'Scan'], ['results', vi ? 'Kết quả quét' : 'Results']] as const).map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
          {tab === id && <motion.span layoutId="shell-tab-pill" className="shell-tab-pill" transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 520, damping: 40 }} />}
          <span className="shell-tab-label">{label}</span>
        </button>)}
      </div>
      <div className="shell-actions">
        <span className="shell-chip"><i className={ollama.available ? 'ok' : ''} aria-hidden="true" />{ollamaText}</span>
        <button type="button" className="btn-header shell-export" disabled={!canExport} onClick={() => setExporting(true)} aria-haspopup="dialog"
          aria-label={vi ? 'Xuất báo cáo' : 'Export report'} title={vi ? 'Xuất báo cáo' : 'Export report'}><Icon d={ICONS.export} size={17} /></button>
        <button type="button" className="btn-header shell-side-toggle" aria-pressed={sideOpen && hasSide} disabled={!hasSide} onClick={toggleSide}
          aria-label={vi ? 'Môi trường, tiến trình và kết quả' : 'Environment, progress and results'} title={vi ? (sideOpen ? 'Ẩn thanh bên phải' : 'Hiện thanh bên phải') : (sideOpen ? 'Hide side panel' : 'Show side panel')}><Icon d={ICONS.list} size={17} /></button>
        {actions}
      </div>
    </header>
    <div className="shell-body">
      <aside id="shell-sidebar" className="shell-sidebar" aria-label={vi ? 'Điều hướng' : 'Navigation'}>
        <nav className="shell-nav">
          <button type="button" onClick={newScan} disabled={session.running}><Icon d={ICONS.plus} />{vi ? 'Lần quét mới' : 'New scan'}</button>
          <button type="button" className={tab === 'library' ? 'active' : ''} onClick={() => setTab('library')}><Icon d={ICONS.search} />{vi ? 'Tìm kiếm tài liệu' : 'Search documents'}</button>
        </nav>
        <nav className="shell-nav shell-nav-main">
          <button type="button" className={tab === 'scan' ? 'active' : ''} onClick={() => setTab('scan')}><Icon d={ICONS.scan} />{vi ? 'Điều tra tài liệu' : 'Investigate'}</button>
        </nav>
        <ProjectList onOpen={() => setTab('scan')} />
        <h2 className="shell-label">{vi ? 'GẦN ĐÂY' : 'RECENT'}</h2>
        <ul className="shell-recent">{recent.length ? recent.map(({ id, title, verdict, current, pinned }) => <li key={id}>
          {naming?.id === id ? <form className="shell-project-edit" onSubmit={event => { event.preventDefault(); submitName(); }}>
            <input autoFocus maxLength={80} value={naming.name} aria-label={vi ? 'Tên dự án' : 'Project name'} onFocus={event => event.currentTarget.select()} onChange={event => setNaming({ id, name: event.target.value })}
              onBlur={() => setNaming(null)} onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); setNaming(null); } }} />
          </form> : <button type="button" className={current ? 'is-focus' : ''} onContextMenu={event => { event.preventDefault(); setConfirmDelete(false); setMenu({ x: event.clientX, y: event.clientY, id }); }} onClick={() => {
            useProjects.getState().clearActive();
            if (id !== recentCurrent?.id) useAgent.getState().open(RECENT, id);
            setTab('scan');
          }}>
            <span><strong title={title}>{title}</strong></span>{pinned && <span className="pin" aria-label={vi ? 'Đã ghim' : 'Pinned'}><Icon d={ICONS.pin} size={13} /></span>}<i className={`dot dot-${verdict}`} aria-hidden="true" />
          </button>}
        </li>) : <li className="shell-empty">{vi ? 'Chưa có lượt điều tra nào.' : 'No investigations yet.'}</li>}</ul>
        {menu && (() => { const target = recent.find(item => item.id === menu.id); return target ? <ContextMenu x={menu.x} y={menu.y} label={vi ? 'Tùy chọn lượt quét' : 'Scan options'} items={menuItems(target.id, target.title, target.pinned)} onClose={closeMenu} /> : null; })()}
        <div className="shell-sidebar-foot">
          <span>Agent ReAct · Qwen3-4B · K = 16</span>
        </div>
      </aside>
      <main className="shell-main">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} className="shell-page" initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: reduced ? 0 : 0.22, ease: [0.2, 0, 0, 1] }}>
            {tab === 'scan' ? (session.prompt ? <AgentChat reveal={reveal} onOpenResults={file => { if (file) useAgent.getState().setFocus(projectId, file); setTab('results'); }} /> : <AgentHome />) : tab === 'library' ? <div className="shell-results">{libNote && <div className="error-bar" role="alert">{libNote}</div>}<LibraryPage onOpen={openDoc} /></div> : <div className="shell-results"><ResultsPage roundIndex={viewIndex} /></div>}
          </motion.div>
        </AnimatePresence>
      </main>
      {hasSide && sideOpen && <AgentSidePanel onOpenResults={file => { useAgent.getState().setFocus(projectId, file); setTab('results'); }} onOpenStep={(file, stage) => { setReveal({ file, stage, n: Date.now() }); }} />}
    </div>
    {exporting && canExport && <ExportDialog rounds={exportRounds} byFile={session.byFile} initial={viewIndex} locale={locale} onClose={() => setExporting(false)} />}
  </div>;
}
