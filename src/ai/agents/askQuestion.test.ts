import { afterEach, describe, expect, it, vi } from 'vitest';
import { CHAT_CONTEXT_TOKENS, estimateChatTokens, fitChat, askQuickQuestion } from './askQuestion';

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

describe('fitChat', () => {
  const turn = (role: 'user' | 'assistant', n: number) => ({ role, text: 'z'.repeat(n) });
  it('giữ nguyên khi vừa; quá dài thì bỏ lượt cũ nhất trước, không để lịch sử bắt đầu bằng câu trả lời', () => {
    const small = [turn('user', 30), turn('assistant', 30)];
    expect(fitChat('hỏi', { history: small })).toMatchObject({ history: small, droppedTurns: 0, contextCut: false });
    const big = [turn('user', 10000), turn('assistant', 10000), turn('user', 10000), turn('assistant', 10000), turn('user', 20), turn('assistant', 20)];
    const fitted = fitChat('hỏi', { history: big });
    expect(fitted.droppedTurns).toBeGreaterThan(0);
    expect(fitted.history[0].role).toBe('user');
    expect(fitted.history.at(-1)).toEqual(big.at(-1));
    expect(estimateChatTokens(fitted) + 500).toBeLessThanOrEqual(CHAT_CONTEXT_TOKENS);
  });

  it('tóm tắt kết quả quá dài thì cắt các dòng cuối, vẫn vừa cửa sổ', () => {
    const context = Array.from({ length: 1500 }, (_, index) => `- "tep-${index}.docx": block; luật IPI-1 dòng ${index}`).join('\n');
    const fitted = fitChat('hỏi', { context });
    expect(fitted.contextCut).toBe(true);
    expect(fitted.context?.startsWith('- "tep-0.docx"')).toBe(true);
    expect(estimateChatTokens(fitted) + 500).toBeLessThanOrEqual(CHAT_CONTEXT_TOKENS);
  });
});
