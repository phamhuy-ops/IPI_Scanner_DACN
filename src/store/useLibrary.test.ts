import { beforeEach, describe, expect, it, vi } from 'vitest';

const doc = (key: string, sessionId: string, scannedAt = 1) => ({ key, file: key, name: key, format: 'TXT', scannedAt, verdict: 'allow' as const, sessionId });

describe('useLibrary', () => {
  beforeEach(() => {
    vi.resetModules();
    const data = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) });
  });

  it('quét lại cùng tài liệu thì thay mục cũ, xóa theo khóa và theo phiên', async () => {
    const { useLibrary } = await import('./useLibrary');
    const { record, remove, removeBySessions } = useLibrary.getState();
    record(doc('a', 's1')); record(doc('b', 's1')); record({ ...doc('a', 's2'), scannedAt: 5 });
    expect(useLibrary.getState().docs.map(item => [item.key, item.sessionId])).toEqual([['a', 's2'], ['b', 's1']]);
    removeBySessions(['s1']);
    expect(useLibrary.getState().docs.map(item => item.key)).toEqual(['a']);
    remove('a');
    expect(useLibrary.getState().docs).toEqual([]);
  });

  it('lưu qua lần mở lại ứng dụng', async () => {
    const first = await import('./useLibrary');
    first.useLibrary.getState().record(doc('a', 's1'));
    vi.resetModules();
    const again = await import('./useLibrary');
    expect(again.useLibrary.getState().docs.map(item => item.key)).toEqual(['a']);
  });
});
