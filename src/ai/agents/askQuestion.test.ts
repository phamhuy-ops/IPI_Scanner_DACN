import { afterEach, expect, it, vi } from 'vitest';
import { askQuickQuestion } from './askQuestion';

afterEach(() => vi.unstubAllGlobals());
const stub = (aiFetch: unknown) => vi.stubGlobal('window', { owaspWorkbench: { aiFetch } });

it('gửi đúng câu hỏi tới model local và không kèm nội dung nào khác của người dùng', async () => {
  const aiFetch = vi.fn().mockResolvedValue({ ok: true, status: 200, body: JSON.stringify({ message: { content: ' Xin chào ' } }) });
  stub(aiFetch);
  await expect(askQuickQuestion('IPI là gì?')).resolves.toBe('Xin chào');
  const sent = JSON.parse(aiFetch.mock.calls[0][0].body);
  expect(sent.model).toBe('qwen3:4b-instruct-2507-q4_K_M');
  expect(sent.messages.map((message: { role: string }) => message.role)).toEqual(['system', 'user']);
  expect(sent.messages[1].content).toBe('IPI là gì?');
});

it('báo lỗi khi Ollama không trả lời hoặc trả rỗng', async () => {
  stub(vi.fn().mockResolvedValue({ ok: false, status: 0, body: '', error: 'ECONNREFUSED' }));
  await expect(askQuickQuestion('x')).rejects.toThrow('ECONNREFUSED');
  stub(vi.fn().mockResolvedValue({ ok: true, status: 200, body: JSON.stringify({ message: { content: '  ' } }) }));
  await expect(askQuickQuestion('x')).rejects.toThrow('Empty');
});
