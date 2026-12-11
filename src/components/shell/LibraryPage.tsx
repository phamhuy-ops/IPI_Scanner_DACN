import { useMemo, useState } from 'react';
import type { RunVerdict } from '../../ai/agents/agentView';
import { useLibrary, type LibraryDoc } from '../../store/useLibrary';
import { useAgent } from '../../store/useAgent';
import { useStore } from '../../store/useStore';
import { ContextMenu } from './ContextMenu';
import { Icon, ICONS } from './icons';

const VERDICT: Record<RunVerdict, [string, string]> = { block: ['Chặn', 'Blocked'], review: ['Cần xem xét', 'Review'], allow: ['Cho qua', 'Allowed'], error: ['Lỗi', 'Error'] };

const labelOf = (doc: LibraryDoc, vi: boolean) => (doc.key.startsWith('text:') ? (vi ? 'Văn bản dán' : 'Pasted text') : doc.name);

/** "Tìm kiếm tài liệu": mọi tài liệu đã quét, mỗi tài liệu một ô (tên, định dạng, ngày quét, kết luận). Xóa bằng chuột phải. */
export function LibraryPage({ onOpen }: { onOpen: (doc: LibraryDoc) => void }) {
  const vi = useStore(state => state.locale) === 'vi';
  const docs = useLibrary(state => state.docs);
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState<{ x: number; y: number; doc: LibraryDoc } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const closeMenu = () => { setMenu(null); setConfirm(false); };
  const shown = useMemo(() => { const q = query.trim().toLowerCase(); return [...docs].sort((a, b) => b.scannedAt - a.scannedAt).filter(doc => !q || labelOf(doc, vi).toLowerCase().includes(q)); }, [docs, query, vi]);
  const when = (time: number) => new Date(time).toLocaleString(vi ? 'vi-VN' : 'en-US', { dateStyle: 'short', timeStyle: 'short' });
  const remove = (doc: LibraryDoc) => { useLibrary.getState().remove(doc.key); useAgent.getState().forgetStamp(doc.key); closeMenu(); };
  return <section className="lib" aria-label={vi ? 'Tìm kiếm tài liệu' : 'Search documents'}>
    <div className="lib-head">
      <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={vi ? 'Tìm tài liệu theo tên…' : 'Search documents by name…'} aria-label={vi ? 'Tìm tài liệu theo tên' : 'Search documents by name'} />
      <span>{vi ? `${shown.length}/${docs.length} tài liệu` : `${shown.length}/${docs.length} documents`}</span>
    </div>
    {shown.length ? <ul className="lib-grid">{shown.map(doc => <li key={doc.key}>
      <button type="button" className="lib-tile" title={labelOf(doc, vi)} onClick={() => onOpen(doc)} onContextMenu={event => { event.preventDefault(); setConfirm(false); setMenu({ x: event.clientX, y: event.clientY, doc }); }}>
        <span className="lib-folder"><Icon d={ICONS.folder} size={28} /></span>
        <strong>{labelOf(doc, vi)}</strong>
        <span className="lib-meta">{doc.format} · {when(doc.scannedAt)}</span>
        <span className={`lib-verdict lib-v-${doc.verdict}`}>{VERDICT[doc.verdict][vi ? 0 : 1]}</span>
      </button>
    </li>)}</ul> : <p className="lib-empty">{docs.length ? (vi ? 'Không có tài liệu nào khớp.' : 'No matching documents.') : (vi ? 'Chưa có tài liệu nào được quét. Tài liệu đã quét sẽ nằm ở đây.' : 'No documents scanned yet. Scanned documents will appear here.')}</p>}
    {menu && <ContextMenu x={menu.x} y={menu.y} label={vi ? 'Tùy chọn tài liệu' : 'Document options'} onClose={closeMenu} items={[
      { id: 'delete', label: confirm ? (vi ? 'Bấm lại để xóa' : 'Click again to delete') : (vi ? 'Xóa tài liệu' : 'Delete document'), icon: <Icon d={ICONS.trash} size={15} />, danger: true, keepOpen: !confirm, onSelect: () => { if (confirm) remove(menu.doc); else setConfirm(true); } }]} />}
  </section>;
}
