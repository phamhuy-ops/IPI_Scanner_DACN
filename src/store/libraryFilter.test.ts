import { describe, expect, it } from 'vitest';
import { NO_FILTER, filterDocs } from './libraryFilter';
import type { LibraryDoc } from './useLibrary';

const NOW = new Date(2026, 11, 11, 15, 0).getTime(), DAY = 86_400_000;
const doc = (name: string, format: string, verdict: LibraryDoc['verdict'], scannedAt: number): LibraryDoc => ({ key: name, file: name, name, format, verdict, scannedAt, sessionId: 's' });
const docs = [doc('b.docx', 'DOCX', 'block', NOW - 1000), doc('a.html', 'HTML', 'allow', NOW - 3 * DAY), doc('c.txt', 'TXT', 'review', NOW - 20 * DAY), doc('d.pdf', 'PDF', 'error', NOW - 60 * DAY)];
const names = (filter = {}) => filterDocs(docs, { ...NO_FILTER, ...filter }, NOW, item => item.name).map(item => item.name);

describe('filterDocs', () => {
  it('mặc định: tất cả, mới nhất trước', () => expect(names()).toEqual(['b.docx', 'a.html', 'c.txt', 'd.pdf']));
  it('trong nhóm là "hoặc", giữa các nhóm là "và"', () => {
    expect(names({ verdicts: ['block', 'allow'] })).toEqual(['b.docx', 'a.html']);
    expect(names({ verdicts: ['block', 'allow'], formats: ['HTML'] })).toEqual(['a.html']);
    expect(names({ formats: ['TXT', 'PDF'] })).toEqual(['c.txt', 'd.pdf']);
  });
  it('lọc theo thời gian quét', () => {
    expect(names({ range: 'today' })).toEqual(['b.docx']);
    expect(names({ range: '7d' })).toEqual(['b.docx', 'a.html']);
    expect(names({ range: '30d' })).toEqual(['b.docx', 'a.html', 'c.txt']);
  });
  it('tìm theo tên và sắp xếp', () => {
    expect(names({ query: ' HTML ' })).toEqual(['a.html']);
    expect(names({ sort: 'oldest' })).toEqual(['d.pdf', 'c.txt', 'a.html', 'b.docx']);
    expect(names({ sort: 'name' })).toEqual(['a.html', 'b.docx', 'c.txt', 'd.pdf']);
  });
});
