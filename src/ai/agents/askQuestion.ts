import { DESKTOP_DETECTOR_MODEL } from './slmCatalog';

const SYSTEM = 'Bạn là trợ lý của Kora.i, ứng dụng kiểm tra tài liệu để tìm chỉ dẫn ẩn nhắm vào AI (prompt injection gián tiếp). '
  + 'Trả lời ngắn gọn, đúng trọng tâm, bằng ngôn ngữ của người hỏi. '
  + 'Bạn CHƯA xem nội dung tài liệu hay kết quả quét; nếu câu hỏi cần chúng, nói rằng kết quả quét sẽ nằm ở phần bên dưới thay vì đoán.';

/**
 * Trả lời nhanh một câu hỏi chung của người dùng bằng model local. Cố ý KHÔNG đưa nội dung tài liệu vào lệnh hỏi,
 * nên tài liệu độc hại không thể chen vào câu trả lời này.
 */
export async function askQuickQuestion(question: string): Promise<string> {
  const bridge = window.owaspWorkbench;
  if (!bridge?.aiFetch) throw new Error('Ollama bridge is unavailable.');
  const response = await bridge.aiFetch({
    providerId: 'ollama', url: 'http://127.0.0.1:11434/api/chat', method: 'POST', timeoutMs: 60_000,
    body: JSON.stringify({ model: DESKTOP_DETECTOR_MODEL, stream: false, options: { temperature: 0.3, num_predict: 400 },
      messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: question }] }),
  });
  if (!response.ok) throw new Error(response.error || `Ollama HTTP ${response.status}`);
  const text = String((JSON.parse(response.body) as { message?: { content?: string } }).message?.content ?? '').trim();
  if (!text) throw new Error('Empty answer.');
  return text;
}
