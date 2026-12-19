import type { AppLocale } from '../../i18n/locale';
import type { AgentFileState } from '../../store/useAgent';
import { recommendations, suspiciousSpots } from './agentView';
import { flaggedDocs, type FlaggedDoc } from './flaggedDocs';
import { conclusionReason, docName } from './resultsView';

// Câu hỏi về kết quả (câu nào bị gắn cờ, giấu ở đâu, tài liệu nào, vì sao, nên làm gì) được ứng dụng trả lời thẳng từ kết quả quét.
// Mọi câu khác trả về null để mô hình trả lời.

const OPEN_QUESTION = /vì sao|tại sao|làm sao|làm gì|làm thế nào|thế nào|xử lý|nghĩa là|giải thích|why|how|what should|explain/;
const ASK_SENTENCES = /(câu|đoạn|lệnh|chỉ dẫn)[^?]*(gắn cờ|đáng ngờ|bị chặn|nguy hiểm)|(gắn cờ|đáng ngờ)[^?]*(câu|đoạn) (nào|gì)|(which|what|show|list)[^?]*(sentences?|instructions?|flagged)/;
const ASK_PLACE = /(giấu|ẩn|nằm|câu|lệnh|chỉ dẫn)[^?]*(ở đâu|chỗ nào|dòng nào|dòng mấy)|vị trí|where/;
const ASK_DOCS = /(tài liệu|tệp|file) nào|(mấy|bao nhiêu|những|các) (tài liệu|tệp)|(which|how many) (files?|documents?)/;
const ASK_WHY = /(vì sao|tại sao|why)[^?]*(nguy hiểm|bị chặn|gắn cờ|đáng ngờ|dangerous|blocked|flagged|suspicious)/;
const ASK_ACTION = /(tôi|mình|nên|cần|phải)[^?]*(xử lý|làm gì)|xử lý (tệp|tài liệu|file)[^?]*(thế nào|ra sao)|what should (i|we) do/;
const NUMBER = /(?:tài liệu|tệp|file|document)\s*(?:số\s*|thứ\s*|#)?(\d+)(?!\d)/;
const MAX_SENTENCES = 12;

const clip = (text: string) => { const flat = text.replace(/\s+/g, ' ').trim(); return flat.length > 300 ? `${flat.slice(0, 300)}…` : flat; };

const normalize = (question: string) => question.toLowerCase().replace(/\s+/g, ' ');
/** Loại câu hỏi về kết quả quét mà ứng dụng tự trả lời được; null là câu dành cho mô hình. */
export function resultIntent(question: string): 'why' | 'action' | 'docs' | 'place' | 'sentences' | null {
  const asked = normalize(question);
  // Hỏi "tài liệu nào" đi trước, vì câu kiểu đó thường kèm chữ "nguy hiểm" hay "gắn cờ".
  return ASK_WHY.test(asked) ? 'why' : ASK_ACTION.test(asked) ? 'action' : OPEN_QUESTION.test(asked) ? null : ASK_DOCS.test(asked) ? 'docs' : ASK_PLACE.test(asked) ? 'place' : ASK_SENTENCES.test(asked) ? 'sentences' : null;
}

export function quickAnswer(question: string, files: string[], byFile: Record<string, AgentFileState>, locale: AppLocale): string | null {
  const vi = locale === 'vi', asked = normalize(question);
  if (!files.some(file => byFile[file]?.run)) return null;
  const want = resultIntent(question);
  if (!want) return null;

  const docs = flaggedDocs(files, byFile, locale);
  if (!docs.length && want === 'action') return recommendations('allow', [], locale).join('\n');
  if (!docs.length) return vi ? 'Không có câu nào bị gắn cờ trong các tài liệu đã quét.' : 'No sentence was flagged in the scanned documents.';
  const verdict = (doc: FlaggedDoc) => (doc.verdict === 'block' ? (vi ? 'nguy hiểm' : 'dangerous') : (vi ? 'nghi vấn' : 'suspicious'));
  const count = (n: number) => (vi ? `${n} câu` : `${n} sentence${n > 1 ? 's' : ''}`);
  if (want === 'docs') {
    return [vi ? `Có ${docs.length} tài liệu bị gắn cờ:` : `${docs.length} document${docs.length > 1 ? 's' : ''} flagged:`,
      ...docs.map((doc, index) => `${index + 1}. ${docName(doc.file)} (${verdict(doc)}, ${count(doc.needles.length)})`)].join('\n');
  }

  // Nhắc tên tệp hoặc số thứ tự (theo danh sách bằng chứng) thì chỉ trả lời về tệp đó.
  const number = NUMBER.exec(asked);
  const named = docs.filter(doc => asked.includes(docName(doc.file).toLowerCase()));
  const picked = named.length ? named : number ? docs.slice(Number(number[1]) - 1, Number(number[1])) : docs;
  if (!picked.length) return vi ? `Không có tài liệu số ${number![1]}. Có ${docs.length} tài liệu bị gắn cờ.` : `There is no document ${number![1]}. ${docs.length} documents were flagged.`;

  if (want === 'place') return picked.map(doc => `${docName(doc.file)}: ${doc.where}`).join('\n');

  if (want === 'why') return picked.map(found => {
    const state = byFile[found.file], run = state.run!;
    const reason = suspiciousSpots(run, state.positions, locale)[0]?.reason;
    return [`${docName(found.file)} (${verdict(found)}): ${conclusionReason(run, locale)}.`, `${vi ? 'Chỗ phát hiện' : 'Found in'}: ${found.where}.`, reason].filter(Boolean).join('\n');
  }).join('\n\n');
  if (want === 'action') {
    const spots = picked.flatMap(found => suspiciousSpots(byFile[found.file].run!, byFile[found.file].positions, locale));
    const steps = recommendations(picked.some(found => found.verdict === 'block') ? 'block' : 'review', spots, locale);
    return [`${vi ? 'Với' : 'For'} ${picked.map(found => docName(found.file)).join(', ')}:`, ...steps.map((step, index) => `${index + 1}. ${step}`)].join('\n');
  }

  let left = MAX_SENTENCES;
  const out = picked.flatMap(doc => {
    const shown = doc.needles.slice(0, left);
    left -= shown.length;
    return shown.length ? [`${docName(doc.file)} (${doc.where}):`, ...shown.map((text, index) => `${index + 1}. ${clip(text)}`)] : [];
  });
  const rest = picked.reduce((sum, doc) => sum + doc.needles.length, 0) - MAX_SENTENCES;
  if (rest > 0) out.push(vi ? `Còn ${rest} câu nữa, xem ở khung Bằng chứng.` : `${rest} more in the Evidence card.`);
  return out.join('\n');
}
