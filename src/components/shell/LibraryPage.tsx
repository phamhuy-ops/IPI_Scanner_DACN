import { useMemo, useState } from 'react';
import type { RunVerdict } from '../../ai/agents/agentView';
import { useLibrary, type LibraryDoc } from '../../store/useLibrary';
import { useAgent } from '../../store/useAgent';
import { useStore } from '../../store/useStore';
import { ContextMenu } from './ContextMenu';
import { Icon, ICONS } from './icons';

const VERDICT: Record<RunVerdict, [string, string]> = { block: ['Nguy hiểm', 'Dangerous'], review: ['Nghi vấn', 'Suspicious'], allow: ['An toàn', 'Safe'], error: ['Không xác định', 'Unknown'] };

/** Tên thư mục chứa tài liệu (đường dẫn đầy đủ hiện ở chú thích khi rê chuột); văn bản dán không nằm trong thư mục nào của người dùng. */
const folderOf = (doc: LibraryDoc, vi: boolean) => (doc.key.startsWith('text:') ? (vi ? 'Văn bản dán' : 'Pasted text') : doc.file.split(/[/\\]/).filter(Boolean).slice(-2, -1)[0] ?? '—');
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
    <div className="lib-main">
    <div className="lib-head">
      <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={vi ? 'Tìm tài liệu theo tên…' : 'Search documents by name…'} aria-label={vi ? 'Tìm tài liệu theo tên' : 'Search documents by name'} />
      <span>{vi ? `${shown.length}/${docs.length} tài liệu` : `${shown.length}/${docs.length} documents`}</span>
    </div>
    {shown.length ? <ul className="lib-grid">{shown.map(doc => <li key={doc.key}>
      <button type="button" className="lib-tile" title={labelOf(doc, vi)} onClick={() => onOpen(doc)} onContextMenu={event => { event.preventDefault(); setConfirm(false); setMenu({ x: event.clientX, y: event.clientY, doc }); }}>
        <span className="lib-file" aria-label={doc.format}>
          <svg width="44" height="54" viewBox="0 0 44 54" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M6 2h22l10 10v38a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" /><path d="M28 2v10h10" /></svg>
          <b>{doc.format.slice(0, 4)}</b>
        </span>
        <span className="lib-info">
          <strong>{labelOf(doc, vi)}</strong>
          <span className="lib-meta" title={doc.file}>{folderOf(doc, vi)}</span>
          <span className="lib-meta">{when(doc.scannedAt)}</span>
          <span className={`lib-verdict lib-v-${doc.verdict}`}>{VERDICT[doc.verdict][vi ? 0 : 1]}</span>
        </span>
      </button>
    </li>)}</ul> : <p className="lib-empty">{docs.length ? (vi ? 'Không có tài liệu nào khớp.' : 'No matching documents.') : (vi ? 'Chưa có tài liệu nào được quét. Tài liệu đã quét sẽ nằm ở đây.' : 'No documents scanned yet. Scanned documents will appear here.')}</p>}
    </div>
    <aside className="lib-filter" aria-label={vi ? 'Lọc tài liệu' : 'Filter documents'}>
      <h3>{vi ? 'Lọc kết quả' : 'Filter results'}</h3>
    </aside>
    {menu && <ContextMenu x={menu.x} y={menu.y} label={vi ? 'Tùy chọn tài liệu' : 'Document options'} onClose={closeMenu} items={[
      { id: 'delete', label: confirm ? (vi ? 'Bấm lại để xóa' : 'Click again to delete') : (vi ? 'Xóa tài liệu' : 'Delete document'), icon: <Icon d={ICONS.trash} size={15} />, danger: true, keepOpen: !confirm, onSelect: () => { if (confirm) remove(menu.doc); else setConfirm(true); } }]} />}
  </section>;
}
