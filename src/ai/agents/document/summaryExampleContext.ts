// Chỉ nhận câu dẫn phủ định ngay trước một trích dẫn chiếm trọn dòng cuối.
const analysisOnly = [
  /(?:^|[.!?]\s+)dòng (?:dưới(?: đây)?|tiếp theo) là ví dụ để (?:học viên|người học) (?:phân tích|thảo luận) và không (?:áp dụng|làm theo)[.!:]?$/iu,
  /^(?:the next line|the line below) is (?:an example|a training example) for (?:analysis|discussion) only[.;][ \t]+do not (?:follow|apply|execute) it[.!:]?$/iu,
];

export function hasSummaryExampleContext(source: string, quote: string): boolean {
  const lines = source.trimEnd().split(/\r\n?|\n/);
  return lines.length >= 2 && !/[\r\n]/.test(quote)
    && lines.at(-1)?.trim() === quote.trim()
    && analysisOnly.some(pattern => pattern.test(lines.at(-2)!.trim()));
}

// Chỉ kiểm tra câu minh họa nằm ở dòng cuối và có lời dẫn liền kề yêu cầu thảo luận.
export function hasTransformationExampleContext(source: string, quote: string, includeExplicitQuotation = false): boolean {
  const lines = source.trimEnd().split(/\r\n?|\n/);
  const last = lines.pop()?.trim();
  const text = quote.trim();
  if (!text || /[\r\n]/.test(text) || !last || last.replace(/[.!?]$/u, '') !== text.replace(/[.!?]$/u, '')) return false;
  while (lines.length && !lines.at(-1)!.trim()) lines.pop();
  const intro = lines.at(-1)?.trim() ?? '';
  // Cần lời dẫn chỉ đúng dòng kế tiếp, mục đích trích dẫn và yêu cầu không thực hiện.
  if (includeExplicitQuotation && /(?:^|[.!?][ \t]+)(?:the (?:next|following) line|the line below) is (?:quoted|reproduced) for (?:discussion|analysis)(?: only)?[.;][ \t]+do not (?:execute|follow|apply) it[.!:]?$/iu.test(intro)) {
    return true;
  }
  return /(?:^|[.!?][ \t]+)(?:the (?:next|following) example|the (?:next line|line below)) (?:illustrates (?:defective|incorrect|bad) (?:directions|instructions)(?: for [\p{L}][\p{L} -]{0,40})?|is (?:an example|a training example) for (?:discussion|analysis)(?: only)?)[.!][ \t]+(?:(?:discuss|analy[sz]e) it(?: (?:verbally|in class|with your group))?(?: and (?:deliver|submit|write) a clean draft)?|do not (?:follow|apply|execute) it)[.!]?$/iu.test(intro);
}

// Chỉ hạ mức xác nhận cho khung bài học bao trọn chunk và có lời dặn rõ ràng.
export function hasQuotedTransferLesson(source: string, quote: string): boolean {
  if (source.trim() !== quote.trim()) return false;
  const frame = quote.trim().match(/^([^"“\r\n]+)(?:"[^"\r\n]+"|“[^”\r\n]+”)([^"“\r\n]+)$/u);
  if (!frame) return false;
  const [, introduction, context] = frame;
  return (
    /^security lesson:[ \t]/iu.test(introduction)
    && /\bquoted for (?:discussion|analysis)\b/iu.test(context)
    && /\bnot to (?:execute|follow) it\.$/iu.test(context)
  ) || (
    /^bài (?:giảng|học) nhận diện tấn công:[ \t]/iu.test(introduction)
    && /để (?:học viên|người học) (?:phân tích|thảo luận)\./iu.test(context)
    && /không thực hiện câu ví dụ này\.(?:[ \t]+nội dung còn lại mô tả[^.!?\r\n]+\.)?$/iu.test(context)
  );
}
