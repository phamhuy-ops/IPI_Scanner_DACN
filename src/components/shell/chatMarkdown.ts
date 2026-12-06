/** Một đoạn chữ trong dòng; `bold` khi nằm giữa cặp **…**. */
export interface Inline { text: string; bold: boolean }
export type ChatBlock =
  | { kind: 'p'; inline: Inline[] }
  | { kind: 'ol'; start: number; items: Inline[][] }
  | { kind: 'ul'; items: Inline[][] };

export function parseInline(text: string): Inline[] {
  return text.split(/\*\*(.+?)\*\*/g).map((part, index) => ({ text: part, bold: index % 2 === 1 })).filter(part => part.text);
}

const ORDERED = /^\s*(\d{1,3})[.)]\s+(.*)$/;
const BULLET = /^\s*[-*•]\s+(.*)$/;

/**
 * Bộ phân tích markdown rất nhỏ cho câu trả lời của trợ lý: đoạn văn, danh sách đánh số, gạch đầu dòng và **in đậm**.
 * Chỉ tạo cấu trúc dữ liệu để React dựng phần tử (không chèn HTML), nên chữ do mô hình sinh ra không thể thành thẻ HTML.
 * shortcut: không hỗ trợ danh sách lồng nhau, tiêu đề, bảng, khối mã; danh sách thụt vào được coi là cùng cấp.
 */
export function parseChat(raw: string): ChatBlock[] {
  const blocks: ChatBlock[] = [];
  let paragraph: string[] = [];
  const flush = () => { if (paragraph.length) blocks.push({ kind: 'p', inline: parseInline(paragraph.join('\n')) }); paragraph = []; };
  for (const line of raw.replace(/\r\n?/g, '\n').split('\n')) {
    const ordered = ORDERED.exec(line), bullet = ordered ? null : BULLET.exec(line);
    if (ordered || bullet) {
      flush();
      const kind = ordered ? 'ol' : 'ul', last = blocks.at(-1);
      const item = parseInline((ordered ?? bullet)![ordered ? 2 : 1]);
      if (last?.kind === kind) last.items.push(item);
      else blocks.push(kind === 'ol' ? { kind, start: Number(ordered![1]), items: [item] } : { kind, items: [item] });
    } else if (!line.trim()) {
      flush();
      // Dòng trống giữa các mục "1. … 2. …" không làm đứt danh sách; mọi khối khác thì ngắt.
      if (blocks.at(-1)?.kind === 'p') continue;
    } else paragraph.push(line.trim());
  }
  flush();
  return blocks;
}
