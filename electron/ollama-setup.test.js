import { describe, expect, it } from 'vitest';
import setup from './ollama-setup';

const stream = lines => ({ ok: true, body: (async function* () { for (const text of lines) yield new TextEncoder().encode(text); })() });

describe('tải model qua Ollama', () => {
  it('cộng tiến độ các lớp, kể cả khi dòng bị cắt giữa hai gói', async () => {
    const seen = [];
    await setup.pullModel({ onProgress: state => seen.push(state), fetchImpl: async () => stream([
      '{"status":"pulling a","digest":"a","total":100,"completed":40}\n{"status":"pulling b",', '"digest":"b","total":10,"completed":10}\n{"status":"success"}\n',
    ]) });
    expect(seen.at(-1)).toEqual({ completed: 50, total: 110, done: true });
  });
  it('báo lỗi của Ollama và lỗi đứt giữa chừng', async () => {
    const run = lines => setup.pullModel({ onProgress: () => {}, fetchImpl: async () => stream(lines) });
    await expect(run(['{"error":"no space left"}\n'])).rejects.toThrow('no space left');
    await expect(run(['{"status":"pulling manifest"}\n'])).rejects.toThrow('ended early');
  });
});
