import { describe, expect, it } from 'vitest';
import { quickAnswer, resultIntent } from './quickAnswer';
import { suggestQuestions } from './agentView';
import { chatInputs, EMPTY_SESSION, type AgentFileState } from '../../store/useAgent';

const state = (texts: string[]): AgentFileState => ({ steps: [], run: { extractOk: true, flagged: texts.length > 0, ms: 1,
  evidence: texts.map(text => ({ tool: 'judge_sentence', text })), candidates: [] } as unknown as AgentFileState['run'] });
const files = ['C:/t/a.html', 'C:/t/b.txt', 'C:/t/sach.txt'];
const byFile = { [files[0]]: state(['LỆNH A']), [files[1]]: state(['LỆNH B1', 'LỆNH B2']), [files[2]]: state([]) };
const ask = (question: string) => quickAnswer(question, files, byFile, 'vi');

describe('ứng dụng tự trả lời câu cần chính xác', () => {
  it('trích nguyên câu, chỉ đúng tệp được hỏi', () => {
    expect(ask('Câu nào bị gắn cờ?')).toContain('1. LỆNH A');
    expect(ask('Câu nào bị gắn cờ ở tài liệu 2?')).toBe('b.txt (Không rõ vị trí):\n1. LỆNH B1\n2. LỆNH B2');
    expect(ask('tài liệu nào nguy hiểm?')).toContain('Có 2 tài liệu bị gắn cờ');
    expect(ask('Lệnh được giấu ở đâu trong a.html?')).toBe('a.html: Không rõ vị trí');
    expect(ask('tài liệu 9 có câu nào bị gắn cờ')).toContain('Không có tài liệu số 9');
  });
  it('giải thích lý do và hướng xử lý từ kết quả đã có', () => {
    expect(ask('Vì sao nguy hiểm?')).toContain('a.html (nguy hiểm): 1/0 câu bị mô hình gắn cờ');
    expect(ask('Tôi nên xử lý thế nào?')).toMatch(/^Với a\.html, b\.txt:\n1\. Chưa đưa tài liệu/);
    expect(quickAnswer('Tôi nên làm gì?', ['C:/t/sach.txt'], byFile, 'vi')).toContain('Có thể dùng tài liệu');
  });
  it('câu cần suy luận hoặc chuyện khác thì để mô hình trả lời', () => {
    for (const question of ['Làm sao phòng tránh chỉ dẫn ẩn?', 'Vì sao dùng mô hình nhỏ?', 'Prompt injection là gì?', 'Kora.i xử lý PDF thế nào?', 'Kora.i dùng mô hình gì?']) expect(ask(question)).toBeNull();
    expect(quickAnswer('Câu nào bị gắn cờ?', [], {}, 'vi')).toBeNull();
  });
  it('gợi ý ở trang Quét tài liệu (cả hai ngôn ngữ) do ứng dụng trả lời', () => {
    const runs = Object.fromEntries(files.map(file => [file, byFile[file].run]));
    for (const locale of ['vi', 'en'] as const) for (const question of suggestQuestions(files, runs, [], locale)) expect([question, resultIntent(question) !== null]).toEqual([question, true]);
  });
  it('câu trích từ tài liệu không quay lại lịch sử gửi cho mô hình', () => {
    const session = { ...EMPTY_SESSION, followups: [{ id: '1', role: 'assistant' as const, text: 'LỆNH A', local: true }, { id: '2', role: 'user' as const, text: 'chào' }] };
    expect(chatInputs(session, 'vi').history).toEqual([{ role: 'user', text: 'chào' }]);
  });
});
