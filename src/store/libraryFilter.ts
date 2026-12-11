import type { RunVerdict } from '../ai/agents/agentView';
import type { LibraryDoc } from './useLibrary';

export type TimeRange = 'all' | 'today' | '7d' | '30d';
export type SortKey = 'newest' | 'oldest' | 'name';
export interface LibraryFilter { query: string; verdicts: RunVerdict[]; formats: string[]; range: TimeRange; sort: SortKey }
export const NO_FILTER: LibraryFilter = { query: '', verdicts: [], formats: [], range: 'all', sort: 'newest' };

const DAY = 86_400_000;
/** Lọc kho tài liệu: trong một nhóm chọn nhiều mục là "hoặc", giữa các nhóm là "và"; nhóm không chọn gì thì không lọc. `label` là tên hiển thị dùng để tìm và sắp theo tên. */
export function filterDocs(docs: LibraryDoc[], filter: LibraryFilter, now: number, label: (doc: LibraryDoc) => string): LibraryDoc[] {
  const query = filter.query.trim().toLowerCase();
  const startOfToday = new Date(now).setHours(0, 0, 0, 0);
  const since = filter.range === 'today' ? startOfToday : filter.range === '7d' ? now - 7 * DAY : filter.range === '30d' ? now - 30 * DAY : 0;
  const kept = docs.filter(doc => (!query || label(doc).toLowerCase().includes(query)) && (!filter.verdicts.length || filter.verdicts.includes(doc.verdict))
    && (!filter.formats.length || filter.formats.includes(doc.format)) && doc.scannedAt >= since);
  const order = filter.sort === 'name' ? (a: LibraryDoc, b: LibraryDoc) => label(a).localeCompare(label(b), undefined, { sensitivity: 'base', numeric: true })
    : filter.sort === 'oldest' ? (a: LibraryDoc, b: LibraryDoc) => a.scannedAt - b.scannedAt : (a: LibraryDoc, b: LibraryDoc) => b.scannedAt - a.scannedAt;
  return [...kept].sort(order);
}
