import { afterEach, describe, expect, it, vi } from 'vitest';
import { CHAT_CONTEXT_TOKENS, estimateChatTokens, askQuickQuestion } from './askQuestion';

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
  // Mô hình nhỏ hay bịa về chính app; lệnh hệ thống phải mang dữ kiện đúng về model và ý nghĩa của K.
  expect(sent.messages[0].content).toContain('Qwen3-4B');
  expect(sent.messages[0].content).toContain('K = 16 nghĩa là mỗi tài liệu chỉ tối đa 16 câu');
});

it('báo lỗi khi Ollama không trả lời hoặc trả rỗng', async () => {
  stub(vi.fn().mockResolvedValue({ ok: false, status: 0, body: '', error: 'ECONNREFUSED' }));
  await expect(askQuickQuestion('x')).rejects.toThrow('ECONNREFUSED');
  stub(vi.fn().mockResolvedValue({ ok: true, status: 200, body: JSON.stringify({ message: { content: '  ' } }) }));
  await expect(askQuickQuestion('x')).rejects.toThrow('Empty');
});

describe('estimateChatTokens', () => {
  it('tăng theo tóm tắt kết quả và lịch sử, chỉ tính 6 lượt gần nhất', () => {
    const base = estimateChatTokens();
    expect(base).toBeGreaterThan(0);
    expect(base).toBeLessThan(CHAT_CONTEXT_TOKENS);
    expect(estimateChatTokens({ context: 'x'.repeat(300) })).toBeGreaterThan(base + 100);
    const turn = { role: 'user' as const, text: 'y'.repeat(300) };
    expect(estimateChatTokens({ history: Array(20).fill(turn) })).toBe(estimateChatTokens({ history: Array(6).fill(turn) }));
  });
});
