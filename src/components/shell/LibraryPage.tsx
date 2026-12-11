import { useMemo, useState } from 'react';
import type { RunVerdict } from '../../ai/agents/agentView';
import { useLibrary, type LibraryDoc } from '../../store/useLibrary';
import { useAgent } from '../../store/useAgent';
import { useStore } from '../../store/useStore';
import { ContextMenu } from './ContextMenu';
import { Icon, ICONS } from './icons';

const VERDICT: Record<RunVerdict, [string, string]> = { block: ['Nguy hiểm', 'Dangerous'], review: ['Nghi vấn', 'Suspicious'], allow: ['An toàn', 'Safe'], error: ['Không xác định', 'Unknown'] };

const LINES = 'M12 26h20M12 33h20M12 40h14';
/** Màu và hình riêng cho từng loại tệp (Word xanh dương, Excel xanh lá, PDF đỏ…); loại lạ dùng trang xám trơn. */
const KINDS: Record<string, { color: string; glyph: string | { text: string } }> = {
  DOCX: { color: '#2b6cdf', glyph: { text: 'W' } }, DOC: { color: '#2b6cdf', glyph: { text: 'W' } }, ODT: { color: '#2b6cdf', glyph: LINES }, RTF: { color: '#2b6cdf', glyph: LINES },
  XLSX: { color: '#1f8a4c', glyph: { text: 'X' } }, XLS: { color: '#1f8a4c', glyph: { text: 'X' } }, CSV: { color: '#1f8a4c', glyph: 'M12 26h20v16H12zM12 34h20M22 26v16' },
  PPTX: { color: '#d4622a', glyph: { text: 'P' } }, PPT: { color: '#d4622a', glyph: { text: 'P' } },
  PDF: { color: '#d93b3b', glyph: LINES }, TXT: { color: '#7c828c', glyph: LINES }, LOG: { color: '#7c828c', glyph: LINES },
  MD: { color: '#5b6b85', glyph: { text: 'M' } }, HTML: { color: '#e0612b', glyph: 'M18 26l-7 7 7 7M26 26l7 7-7 7' }, HTM: { color: '#e0612b', glyph: 'M18 26l-7 7 7 7M26 26l7 7-7 7' }, XML: { color: '#e0612b', glyph: 'M18 26l-7 7 7 7M26 26l7 7-7 7' },
  JSON: { color: '#c9962a', glyph: 'M19 25c-4 0-4 3-4 5s-1 3-3 3c2 0 3 1 3 3s0 5 4 5M25 25c4 0 4 3 4 5s1 3 3 3c-2 0-3 1-3 3s0 5-4 5' },
  PNG: { color: '#8a5cd6', glyph: 'M11 42l7-9 5 6 4-4 6 7zM30 28h.01' }, JPG: { color: '#8a5cd6', glyph: 'M11 42l7-9 5 6 4-4 6 7zM30 28h.01' }, JPEG: { color: '#8a5cd6', glyph: 'M11 42l7-9 5 6 4-4 6 7zM30 28h.01' },
};
function FileIcon({ format }: { format: string }) {
  const kind = KINDS[format.toUpperCase()] ?? { color: '#7c828c', glyph: '' };
  return <svg className="lib-file" width="38" height="56" viewBox="4 2 34 50" fill="none" role="img" aria-label={format}>
    <path d="M6 2h22l10 10v38a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill={kind.color} />
    <path d="M28 2v8a2 2 0 0 0 2 2h8z" fill="#fff" fillOpacity=".35" />
    <g transform="translate(-1 -2)">{typeof kind.glyph === 'string' ? (kind.glyph && <path d={kind.glyph} stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />) : <text x="21" y="41" textAnchor="middle" fontSize="19" fontWeight="700" fill="#fff" fontFamily="inherit">{kind.glyph.text}</text>}</g>
  </svg>;
}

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
        <FileIcon format={doc.format} />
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
