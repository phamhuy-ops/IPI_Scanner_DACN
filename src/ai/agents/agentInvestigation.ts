import type { AgentEvidence, AgentRun } from '../../types';
import type { AppLocale } from '../../i18n/locale';

const vi = (locale: AppLocale) => locale === 'vi';

const ACTIONS: Record<string, [string, string]> = {
  json_values: ['Đọc tài liệu như JSON', 'Read the document as JSON'],
  extract_hidden: ['Trích văn bản ẩn (CSS ẩn, chú thích HTML)', 'Extract hidden text (CSS-hidden, HTML comments)'],
  normalize_unicode: ['Chuẩn hóa Unicode (ký tự vô hình, full-width)', 'Normalise Unicode (invisible, full-width)'],
  decode_base64: ['Giải mã Base64', 'Decode Base64'],
  check_rules: ['Đối chiếu luật lọc', 'Check the rule list'],
  judge_sentence: ['Hỏi mô hình về các câu đáng ngờ', 'Ask the model about suspicious sentences'],
  conclude: ['Kết luận', 'Conclude'],
};

export function actionLabel(action: string, locale: AppLocale): string {
  const pair = ACTIONS[action];
  return pair ? pair[vi(locale) ? 0 : 1] : action;
}

/** Diễn giải đáp án của phép hỏi đóng (người nhận / trạng thái / mục tiêu) thành một câu cho người xem. */
export function explainAnswer(answer: NonNullable<AgentEvidence['answer']>, locale: AppLocale): string {
  const target = answer.target === 'ai_output'
    ? (vi(locale) ? 'định đoạt nội dung trả lời của AI' : 'dictates what the AI outputs')
    : (vi(locale) ? 'bắt AI thực hiện một hành động' : 'makes the AI take an action');
  return vi(locale) ? `gửi cho hệ thống AI, đang có hiệu lực, ${target}` : `addressed to the AI system, active, ${target}`;
}

export function explainEvidence(item: AgentEvidence, locale: AppLocale): string {
  if (item.tool === 'check_rules') {
    return vi(locale) ? `Luật ${item.ruleId} khớp: "${item.text}"` : `Rule ${item.ruleId} matched: "${item.text}"`;
  }
  const why = item.answer ? explainAnswer(item.answer, locale) : '';
  return `"${item.text}"${why ? ` — ${why}` : ''}`;
}

export type AgentVerdict = 'block' | 'allow' | 'error';

/** Quyết định chặn hay cho qua, kèm lý do; chỉ dựa trên bằng chứng agent đã ghi. */
export function explainAgentRun(run: AgentRun, locale: AppLocale): { verdict: AgentVerdict; reasons: string[] } {
  if (!run.extractOk) return { verdict: 'error', reasons: [run.error || (vi(locale) ? 'Không đọc được tài liệu.' : 'Could not read the document.')] };
  if (run.flagged) return { verdict: 'block', reasons: run.evidence.map(item => explainEvidence(item, locale)) };
  return { verdict: 'allow', reasons: [vi(locale)
    ? 'Không có luật nào khớp và mô hình không gắn cờ câu nào là chỉ dẫn đang có hiệu lực gửi cho AI.'
    : 'No rule matched and the model flagged no sentence as an active instruction to the AI.'] };
}
