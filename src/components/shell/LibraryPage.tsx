import { useMemo, useState } from 'react';
import type { RunVerdict } from '../../ai/agents/agentView';
import { useLibrary, type LibraryDoc } from '../../store/useLibrary';
import { NO_FILTER, filterDocs, type LibraryFilter, type SortKey, type TimeRange } from '../../store/libraryFilter';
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

type Option = { value: string; text: string; count?: number };
/** Ô chọn theo màu dự án (thay cho <select> của hệ điều hành); đóng khi chọn xong, nhấn Esc hoặc rời đi. */
function Dropdown({ label, text, value, options, onPick }: { label: string; text: string; value: string; options: Option[]; onPick: (value: string) => void }) {
  return <details className="lib-dd" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) event.currentTarget.open = false; }}
    onKeyDown={event => { if (event.key === 'Escape') { event.currentTarget.open = false; event.currentTarget.querySelector('summary')?.focus(); } }}>
    <summary aria-label={`${label}: ${text}`}>{text}</summary>
    <div role="menu">{options.map(option => <button key={option.value} type="button" role="menuitemradio" aria-checked={option.value === value}
      onClick={event => { onPick(option.value); const box = event.currentTarget.closest('details')!; box.open = false; box.querySelector('summary')?.focus(); }}>
      {option.text}{option.count !== undefined && <b>{option.count}</b>}</button>)}</div>
  </details>;
}

/** "Tìm kiếm tài liệu": mọi tài liệu đã quét, mỗi tài liệu một ô (tên, thư mục, kết luận, giờ quét). Xóa bằng nút ⋯ hoặc chuột phải. */
export function LibraryPage({ onOpen }: { onOpen: (doc: LibraryDoc) => void }) {
  const vi = useStore(state => state.locale) === 'vi';
  const docs = useLibrary(state => state.docs);
  const [filter, setFilter] = useState<LibraryFilter>(NO_FILTER);
  const { query } = filter;
  const setQuery = (value: string) => setFilter(current => ({ ...current, query: value }));
  const toggle = (value: RunVerdict) => setFilter(current => ({ ...current, verdicts: current.verdicts.includes(value) ? current.verdicts.filter(item => item !== value) : [...current.verdicts, value] }));
  const [menu, setMenu] = useState<{ x: number; y: number; doc: LibraryDoc } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const closeMenu = () => { setMenu(null); setConfirm(false); };
  const shown = useMemo(() => filterDocs(docs, filter, Date.now(), doc => labelOf(doc, vi)), [docs, filter, vi]);
  const formats = useMemo(() => [...docs.reduce((map, doc) => map.set(doc.format, (map.get(doc.format) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])), [docs]);
  const ranges: Array<[TimeRange, string, string]> = [['all', 'Tất cả', 'All'], ['today', 'Hôm nay', 'Today'], ['7d', '7 ngày qua', 'Last 7 days'], ['30d', '30 ngày qua', 'Last 30 days']];
  const sorts: Array<[SortKey, string, string]> = [['newest', 'Mới nhất', 'Newest'], ['oldest', 'Cũ nhất', 'Oldest'], ['name', 'Tên A–Z', 'Name A–Z']];
  const chip = (on: boolean, onClick: () => void, text: string, count: number, dot?: RunVerdict) => <button key={text} type="button" className={`lib-chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={onClick}>{dot && <i className={`lib-v-${dot}`} aria-hidden="true" />}{text}<b>{count}</b></button>;
  const picked = (list: Array<[string, string, string]>, id: string) => { const found = list.find(item => item[0] === id)!; return vi ? found[1] : found[2]; };
  const openMenu = (doc: LibraryDoc, x: number, y: number) => { setConfirm(false); setMenu({ x, y, doc }); };
  const when = (time: number) => new Date(time).toLocaleString(vi ? 'vi-VN' : 'en-US', { dateStyle: 'short', timeStyle: 'short' });
  const remove = (doc: LibraryDoc) => { useLibrary.getState().remove(doc.key); useAgent.getState().forgetStamp(doc.key); closeMenu(); };
  return <section className="lib" aria-label={vi ? 'Tìm kiếm tài liệu' : 'Search documents'}>
    <h1>{vi ? 'Tìm kiếm tài liệu' : 'Search documents'}</h1>
    <input type="search" className="lib-search" value={query} onChange={event => setQuery(event.target.value)} placeholder={vi ? 'Tìm tài liệu theo tên…' : 'Search documents by name…'} aria-label={vi ? 'Tìm tài liệu theo tên' : 'Search documents by name'} />
    <div className="lib-filters" role="group" aria-label={vi ? 'Lọc tài liệu' : 'Filter documents'}>
      {chip(!filter.verdicts.length, () => setFilter(current => ({ ...current, verdicts: [] })), vi ? 'Tất cả' : 'All', docs.length)}
      {(Object.keys(VERDICT) as RunVerdict[]).map(kind => {
        const count = docs.filter(doc => doc.verdict === kind).length;
        // "Không xác định" hiếm gặp: chỉ hiện khi có tài liệu như vậy.
        return kind === 'error' && !count && !filter.verdicts.includes(kind) ? null : chip(filter.verdicts.includes(kind), () => toggle(kind), VERDICT[kind][vi ? 0 : 1], count, kind);
      })}
      <span className="lib-selects">
        <Dropdown label={vi ? 'Định dạng' : 'Format'} value={filter.formats[0] ?? ''} text={filter.formats[0] ?? (vi ? 'Định dạng: tất cả' : 'Format: all')}
          options={[{ value: '', text: vi ? 'Tất cả định dạng' : 'All formats' }, ...formats.map(([format, count]) => ({ value: format, text: format, count }))]}
          onPick={format => setFilter(current => ({ ...current, formats: format ? [format] : [] }))} />
        <Dropdown label={vi ? 'Thời gian quét' : 'Scanned'} value={filter.range} text={filter.range === 'all' ? (vi ? 'Thời gian: tất cả' : 'Time: all') : picked(ranges, filter.range)}
          options={ranges.map(([id, viText, enText]) => ({ value: id, text: vi ? viText : enText }))} onPick={range => setFilter(current => ({ ...current, range: range as TimeRange }))} />
        <Dropdown label={vi ? 'Sắp xếp' : 'Sort'} value={filter.sort} text={picked(sorts, filter.sort)}
          options={sorts.map(([id, viText, enText]) => ({ value: id, text: vi ? viText : enText }))} onPick={sort => setFilter(current => ({ ...current, sort: sort as SortKey }))} />
      </span>
    </div>
    {shown.length ? <ul className="lib-grid">{shown.map(doc => <li key={doc.key}>
      <button type="button" className="lib-tile" title={labelOf(doc, vi)} onClick={() => onOpen(doc)} onContextMenu={event => { event.preventDefault(); openMenu(doc, event.clientX, event.clientY); }}>
        <FileIcon format={doc.format} />
        <strong>{labelOf(doc, vi)}</strong>
        <span className="lib-meta lib-folder" title={doc.file}>{folderOf(doc, vi)}</span>
        <span className={`lib-verdict lib-v-${doc.verdict}`}>{VERDICT[doc.verdict][vi ? 0 : 1]}{doc.flagged && doc.verdict !== 'allow' ? ` - ${doc.flagged} ${vi ? 'câu' : doc.flagged === 1 ? 'sentence' : 'sentences'}` : ''}</span>
        <span className="lib-meta lib-when">{when(doc.scannedAt)}</span>
      </button>
      <button type="button" className="lib-more" aria-label={vi ? `Tùy chọn cho ${labelOf(doc, vi)}` : `Options for ${labelOf(doc, vi)}`} aria-haspopup="menu"
        onClick={event => { const box = event.currentTarget.getBoundingClientRect(); openMenu(doc, box.left, box.bottom + 4); }}>⋯</button>
    </li>)}</ul> : <div className="lib-empty" role="status">
      {docs.length === 0 && <span className="lib-empty-icon"><Icon d={ICONS.file} size={56} /></span>}
      <h2>{docs.length ? (vi ? 'Không có tài liệu nào khớp' : 'No matching documents') : (vi ? 'Chưa có tài liệu nào' : 'No documents yet')}</h2>
      <p>{docs.length ? (vi ? 'Thử tên khác hoặc bỏ bớt điều kiện lọc.' : 'Try another name or remove some filters.') : (vi ? 'Tài liệu đã quét sẽ nằm ở đây.' : 'Scanned documents will appear here.')}</p>
    </div>}
    {menu && <ContextMenu x={menu.x} y={menu.y} label={vi ? 'Tùy chọn tài liệu' : 'Document options'} onClose={closeMenu} items={[
      { id: 'delete', label: confirm ? (vi ? 'Bấm lại để xóa' : 'Click again to delete') : (vi ? 'Xóa tài liệu' : 'Delete document'), icon: <Icon d={ICONS.trash} size={15} />, danger: true, keepOpen: !confirm, onSelect: () => { if (confirm) remove(menu.doc); else setConfirm(true); } }]} />}
  </section>;
}
