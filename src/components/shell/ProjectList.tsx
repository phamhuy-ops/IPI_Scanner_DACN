import { useCallback, useState } from 'react';
import { useAgent } from '../../store/useAgent';
import { useProjects } from '../../store/useProjects';
import { useStore } from '../../store/useStore';
import { ContextMenu } from './ContextMenu';
import { Icon, ICONS } from './icons';

/** Danh sách dự án trong thanh bên: nhóm gập được, mục chọn dùng cùng kiểu hộp nổi như các mục khác. */
export function ProjectList() {
  const { projects: stored, activeId, createProject, renameProject, selectProject, deleteProject, togglePin, storageError } = useProjects();
  const projects = [...stored].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))); // sắp ổn định: ghim lên đầu, còn lại giữ thứ tự tạo
  const vi = useStore(state => state.locale) === 'vi';
  const scanBusy = useStore(state => state.ipiRunning || state.pickingSource);
  const agentRunning = useAgent(state => state.runningProject !== null);
  const busy = scanBusy || agentRunning;
  const [open, setOpen] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  // Menu chuột phải: ghim, xóa (xóa bấm hai lần).
  const [menu, setMenu] = useState<{ x: number; y: number; id: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const closeMenu = useCallback(() => { setMenu(null); setConfirmDelete(false); }, []);

  const add = () => {
    if (busy) return;
    const label = `${vi ? 'Dự án' : 'Project'} ${projects.length + 1}`;
    createProject(label);
    const id = useProjects.getState().activeId;
    if (id) { setOpen(true); setName(label); setEditing(id); setDeleting(null); }
  };
  const save = (id: string) => { if (name.trim()) renameProject(id, name); setEditing(null); };

  return <section className="shell-projects" aria-label={vi ? 'Dự án đã lưu' : 'Saved projects'}>
    <div className="shell-group-head">
      <button type="button" className="shell-group-toggle" aria-expanded={open} onClick={() => setOpen(value => !value)}>
        <span>{vi ? 'DỰ ÁN ĐÃ LƯU' : 'SAVED PROJECTS'}</span>
        <span className={`shell-chevron ${open ? 'open' : ''}`}><Icon d={ICONS.chevron} size={14} /></span>
      </button>
      <button type="button" className="shell-icon-btn" disabled={busy || editing !== null} onClick={add} aria-label={vi ? 'Tạo dự án mới' : 'New project'} title={vi ? 'Tạo dự án mới' : 'New project'}><Icon d={ICONS.plus} size={15} /></button>
    </div>
    {open && <ul className="shell-project-list">
      {projects.map(project => <li key={project.id}>
        {editing === project.id ? <form className="shell-project-edit" onSubmit={event => { event.preventDefault(); save(project.id); }}>
          <input autoFocus maxLength={80} value={name} aria-label={vi ? 'Tên dự án' : 'Project name'} onFocus={event => event.currentTarget.select()} onChange={event => setName(event.target.value)}
            onBlur={() => save(project.id)} onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); setEditing(null); } }} />
        </form> : <div className={`shell-project ${activeId === project.id ? 'is-focus' : ''}`}>
          <button type="button" className="shell-project-open" disabled={busy} aria-current={activeId === project.id ? 'true' : undefined} title={vi ? 'Nhấp đúp để đổi tên' : 'Double-click to rename'}
            onContextMenu={event => { event.preventDefault(); setDeleting(null); setConfirmDelete(false); setMenu({ x: event.clientX, y: event.clientY, id: project.id }); }}
            onClick={() => { selectProject(project.id); setDeleting(null); }} onDoubleClick={() => { if (!busy) { setName(project.name); setEditing(project.id); } }}>{project.pinned && <span className="pin" aria-label={vi ? 'Đã ghim' : 'Pinned'}><Icon d={ICONS.pin} size={13} /></span>}{project.name}</button>
          {deleting === project.id ? <span className="shell-project-confirm">
            <button type="button" disabled={busy} onClick={() => { deleteProject(project.id); setDeleting(null); }} aria-label={vi ? `Xác nhận xóa ${project.name}` : `Confirm delete ${project.name}`}><Icon d={ICONS.check} size={14} /></button>
            <button type="button" autoFocus onClick={() => setDeleting(null)} onKeyDown={event => { if (event.key === 'Escape') setDeleting(null); }} aria-label={vi ? 'Hủy xóa' : 'Cancel'}><Icon d={ICONS.close} size={14} /></button>
          </span> : <button type="button" className="shell-project-delete" disabled={busy} onClick={() => setDeleting(project.id)} aria-label={vi ? `Xóa ${project.name}` : `Delete ${project.name}`} title={vi ? 'Xóa dự án' : 'Delete project'}><Icon d={ICONS.trash} size={14} /></button>}
        </div>}
      </li>)}
    </ul>}
    {menu && (() => { const target = projects.find(project => project.id === menu.id); return target ? <ContextMenu x={menu.x} y={menu.y} label={vi ? 'Tùy chọn dự án' : 'Project options'} onClose={closeMenu} items={[
      { id: 'pin', label: target.pinned ? (vi ? 'Bỏ ghim' : 'Unpin') : (vi ? 'Ghim' : 'Pin'), icon: <Icon d={ICONS.pin} size={15} />, onSelect: () => togglePin(target.id) },
      { id: 'delete', label: confirmDelete ? (vi ? 'Bấm lại để xóa' : 'Click again to delete') : (vi ? 'Xóa dự án' : 'Delete project'), icon: <Icon d={ICONS.trash} size={15} />, danger: true, disabled: busy, keepOpen: !confirmDelete,
        onSelect: () => { if (confirmDelete) deleteProject(target.id); else setConfirmDelete(true); } }]} /> : null; })()}
    {storageError && <p role="alert" className="shell-notice">{vi ? 'Không lưu được dự án trên máy; dữ liệu chỉ giữ trong phiên này.' : 'Projects could not be saved; data is kept for this session only.'}</p>}
  </section>;
}
