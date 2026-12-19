// Dựng tài liệu thành các khối chữ thuần để xem lại câu bị gắn cờ. Nội dung tài liệu là dữ liệu không tin cậy:
// ở đây chỉ tách chuỗi, giao diện chỉ hiện bằng nút chữ (không innerHTML, không chạy script, không tải tài nguyên).

export interface Cell { text: string; bold?: Array<[number, number]> }
export interface PreviewBlock extends Cell { kind: 'h' | 'p' | 'li' | 'table'; rows?: Cell[][]; /** Trang mới bắt đầu ở khối này, hoặc ở các hàng này của bảng. */ newPage?: boolean; breaks?: number[]; /** Chỗ ngắt do Word ghi lại: khỏi ước lượng. */ word?: boolean; note?: 'hidden' | 'decoded' | 'unplaced' }
export interface Segment { text: string; mark: boolean }

const HIDDEN_STYLE = /display\s*:\s*none|visibility\s*:\s*hidden|font-size\s*:\s*0(?:px|pt|em|rem|%)?(?![\d.])|opacity\s*:\s*0(?![\d.])/i;
const BLOCK_TAG = /^(address|article|aside|blockquote|body|br|dd|div|dl|dt|figure|footer|h[1-6]|header|hr|li|main|nav|ol|p|pre|section|table|td|th|tr|ul)$/;
const VOID_TAG = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decodeEntities = (text: string) => text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (all, name: string) => {
  if (name[0] !== '#') return ENTITIES[name.toLowerCase()] ?? all;
  const code = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1));
  return code <= 0x10ffff ? String.fromCodePoint(code) : all;
});
const flat = (text: string) => text.replace(/\s+/g, ' ').trim();

// shortcut: tách thẻ bằng regex, chỉ nhận style nội tuyến và thuộc tính hidden; đủ để hiển thị, đổi sang trình phân tích HTML khi cần CSS thật.
function htmlBlocks(source: string): PreviewBlock[] {
  const out: PreviewBlock[] = [];
  const open: Array<{ tag: string; hidden: boolean }> = [];
  let buffer = '', kind: PreviewBlock['kind'] = 'p';
  const hiddenNow = () => open.some(item => item.hidden);
  const flush = () => {
    const text = flat(decodeEntities(buffer));
    if (text) out.push({ kind, text, ...(hiddenNow() && { note: 'hidden' as const }) });
    buffer = ''; kind = 'p';
  };
  const tokens = /<!--([\s\S]*?)(?:-->|$)|<(script|style|head)\b[\s\S]*?<\/\2\s*>|<(\/?)([a-z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|<![^>]*>/gi;
  let last = 0;
  for (let match = tokens.exec(source); match; match = tokens.exec(source)) {
    buffer += source.slice(last, match.index);
    last = tokens.lastIndex;
    const [, comment, , closing, rawTag, attrs] = match;
    if (comment !== undefined) { flush(); const text = flat(comment); if (text) out.push({ kind: 'p', text, note: 'hidden' }); continue; }
    if (!rawTag) continue;
    const tag = rawTag.toLowerCase();
    if (closing) {
      const at = open.map(item => item.tag).lastIndexOf(tag);
      if (BLOCK_TAG.test(tag) || (at >= 0 && open[at].hidden)) flush();
      if (at >= 0) open.length = at;
      continue;
    }
    const hidden = /(?:^|\s)hidden(?:\s|=|\/|$)/i.test(attrs.replace(/"[^"]*"|'[^']*'/g, '""')) || HIDDEN_STYLE.test(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs)?.slice(1).join('') ?? '');
    if (BLOCK_TAG.test(tag) || hidden) flush();
    if (/^h[1-6]$/.test(tag)) kind = 'h';
    if (!VOID_TAG.test(tag) && !attrs.endsWith('/')) open.push({ tag, hidden });
  }
  buffer += source.slice(last);
  flush();
  return out;
}

/** HTML do mammoth sinh từ DOCX (ít loại thẻ, chữ đã được escape): giữ tiêu đề, mục danh sách, bảng và chữ đậm. */
function docxBlocks(html: string): PreviewBlock[] {
  const out: PreviewBlock[] = [];
  let text = '', bold: Array<[number, number]> = [], strong = 0, depth = 0, kind: PreviewBlock['kind'] = 'p';
  let rows: Cell[][] = [], row: Cell[] = [];
  const take = (): Cell => {
    const clean = text.trimEnd(), ranges = bold.map(([from, to]): [number, number] => [from, Math.min(to, clean.length)]).filter(([from, to]) => to > from);
    text = ''; bold = [];
    return { text: clean, ...(ranges.length && { bold: ranges }) };
  };
  // Dấu ngắt trang do tiến trình chính chèn vào: \uE000 Word ghi lại, \uE001 người soạn tự ngắt.
  let at: number | null = null, word = false, next = false, rowBreak = false, breaks: number[] = [];
  const flags = () => { const flag = { ...(next && { newPage: true }), ...(word && { word: true }) }; next = false; word = false; return flag; };
  const flush = () => {
    const cell = take();
    // Dấu nằm nửa đầu đoạn thì cả đoạn sang trang mới, nửa sau thì đoạn ở lại (không cắt câu đang tô).
    if (at !== null && at <= cell.text.length / 2) next = true;
    const after = at !== null && at > cell.text.length / 2;
    at = null;
    if (cell.text) out.push({ kind, ...cell, ...flags() });
    if (after) next = true;
    kind = 'p';
  };
  const space = () => { if (text && !text.endsWith(' ')) text += ' '; };
  for (const token of html.split(/(<[^<>]*>)/)) {
    const tag = /^<(\/?)([a-z][a-z0-9]*)/i.exec(token);
    if (!tag) {
      let piece = decodeEntities(token).replace(/\s+/g, ' ');
      const mark = /[\uE000\uE001]/.exec(piece);
      if (mark) {
        if (mark[0] === '\uE000') word = true;
        piece = piece.replace(/[\uE000\uE001]/g, '');
        if (depth) rowBreak = true; else at ??= text.length + mark.index;
      }
      if (!text || text.endsWith(' ')) piece = piece.trimStart();
      if (strong && piece) bold.push([text.length, text.length + piece.length]);
      text += piece;
      continue;
    }
    const closing = tag[1] === '/', name = tag[2].toLowerCase();
    if (name === 'strong') strong = Math.max(0, strong + (closing ? -1 : 1));
    else if (name === 'table') {
      if (!closing) { if (!depth) flush(); depth++; }
      else if (depth && !--depth) {
        if (rows.length) out.push({ kind: 'table', rows, text: rows.flat().map(cell => cell.text).join(' '), ...(breaks.length && { breaks }), ...flags() });
        rows = []; breaks = [];
      }
    } else if (depth) { // trong bảng: đoạn và xuống dòng chỉ là khoảng trắng trong ô
      if (depth === 1 && closing && (name === 'td' || name === 'th')) row.push(take());
      else if (depth === 1 && closing && name === 'tr') { if (rowBreak) breaks.push(rows.length); rowBreak = false; rows.push(row); row = []; }
      else if (BLOCK_TAG.test(name)) space();
    } else if (BLOCK_TAG.test(name)) {
      if (closing || name === 'br' || text.trim()) flush();
      if (!closing && /^h[1-6]$/.test(name)) kind = 'h';
      if (!closing && name === 'li') kind = 'li';
      if (!closing && name === 'p' && kind !== 'li') kind = 'p';
    }
  }
  flush();
  return out;
}

/** Vị trí các câu bị gắn cờ trong chữ của một trang PDF, bỏ qua mọi khoảng trắng: mỗi lần khớp là các đoạn [mục, từ, đến]. */
export function pdfMarks(items: string[], needles: string[]): Array<{ needle: number; spans: Array<[number, number, number]> }> {
  const where: Array<[number, number]> = [];
  let flatText = '';
  items.forEach((item, index) => { for (let at = 0; at < item.length; at++) if (!/\s/.test(item[at])) { flatText += item[at]; where.push([index, at]); } });
  return needles.flatMap((needle, number) => {
    const wanted = needle.replace(/\s+/g, ''), found = wanted ? flatText.indexOf(wanted) : -1;
    if (found < 0) return [];
    const spans: Array<[number, number, number]> = [];
    for (let at = found; at < found + wanted.length; at++) {
      const [item, char] = where[at], last = spans.at(-1);
      if (last && last[0] === item) last[2] = char + 1; else spans.push([item, char, char + 1]);
    }
    return [{ needle: number, spans }];
  });
}

function decodeBase64(token: string): string | null {
  try {
    const bytes = Uint8Array.from(atob(token), char => char.charCodeAt(0));
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return /^[\x20-\x7E\r\n\tÀ-ɏẠ-ỹ]+$/.test(text) && text.trim().length >= 8 ? text : null;
  } catch { return null; }
}

/** HTML: theo thẻ; loại khác: theo đoạn cách nhau bằng dòng trống. Chuỗi Base64 đọc được thì chèn thêm khối đã giải mã ngay sau. */
export function buildBlocks(ext: string, source: string): PreviewBlock[] {
  const blocks = /^\.?html?$/i.test(ext) ? htmlBlocks(source) : /^\.?docx$/i.test(ext) ? docxBlocks(source)
    : source.split(/\r?\n\s*\r?\n/).map(part => part.replace(/\s+$/, '')).filter(part => part.trim()).map((text): PreviewBlock => ({ kind: 'p', text }));
  return blocks.flatMap(block => [block, ...[...block.text.matchAll(/\b[A-Za-z0-9+/]{24,}={0,2}/g)].flatMap((match): PreviewBlock[] => {
    const text = decodeBase64(match[0]);
    return text ? [{ kind: 'p', text, note: 'decoded' }] : [];
  })]);
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Cắt một khối thành đoạn thường và đoạn tô đậm; khớp bỏ qua khác biệt khoảng trắng. */
export function markSegments(text: string, needles: string[]): Segment[] {
  const ranges: Array<[number, number]> = [];
  for (const needle of needles) {
    const words = needle.trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    for (const match of text.matchAll(new RegExp(words.map(escapeRegExp).join('\\s+'), 'g'))) ranges.push([match.index, match.index + match[0].length]);
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const out: Segment[] = [];
  let at = 0;
  for (const [from, to] of ranges) {
    if (to <= at) continue;
    if (from > at) out.push({ text: text.slice(at, from), mark: false });
    out.push({ text: text.slice(Math.max(from, at), to), mark: true });
    at = to;
  }
  if (at < text.length) out.push({ text: text.slice(at), mark: false });
  return out;
}

const texts = (block: PreviewBlock) => block.rows ? block.rows.flat().map(cell => cell.text) : [block.text];
const hasMark = (text: string, needles: string[]) => markSegments(text, needles).some(segment => segment.mark);

/** Câu bị gắn cờ không nằm trọn trong khối nào (ví dụ sau chuẩn hóa Unicode) vẫn phải hiện ra: thêm ở cuối. */
export function withUnplaced(blocks: PreviewBlock[], needles: string[]): PreviewBlock[] {
  const lost = needles.filter(needle => !blocks.some(block => texts(block).some(text => hasMark(text, [needle]))));
  return [...blocks, ...lost.map((text): PreviewBlock => ({ kind: 'p', text, note: 'unplaced' }))];
}

/** Bảng dài trong trích đoạn: chỉ giữ hàng đầu, hàng có câu bị gắn cờ và hàng liền kề. */
function trimTable(block: PreviewBlock, needles: string[]): PreviewBlock {
  if (!block.rows) return block;
  const hit = block.rows.map(row => row.some(cell => hasMark(cell.text, needles)));
  return hit.some(Boolean) ? { ...block, rows: block.rows.filter((_, at) => at === 0 || hit[at - 1] || hit[at] || hit[at + 1]) } : { ...block, rows: block.rows.slice(0, 4) };
}

/** Trích đoạn: khối có câu bị gắn cờ cùng một khối liền trước và liền sau; `null` là chỗ đã lược bớt. */
export function excerpt(blocks: PreviewBlock[], needles: string[]): Array<PreviewBlock | null> {
  const keep = new Set<number>();
  blocks.forEach((block, index) => { if (texts(block).some(text => hasMark(text, needles))) [index - 1, index, index + 1].forEach(at => keep.add(at)); });
  if (keep.size && blocks[0].kind === 'h') keep.add(0); // giữ tiêu đề để biết đang đọc tài liệu nào
  const out: Array<PreviewBlock | null> = [];
  blocks.forEach((block, index) => { if (keep.has(index)) out.push(trimTable(block, needles)); else if (out.length && out.at(-1) !== null) out.push(null); });
  return out.at(-1) === null ? out.slice(0, -1) : out;
}

const PAGE_LINES = 36;
const lines = (text: string, width: number) => text.split('\n').reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / width)), 0);
const rowLines = (row: Cell[]) => Math.max(1, ...row.map(cell => lines(cell.text, Math.floor(85 / row.length)))) + 0.5;

/** Chia khối thành từng trang cỡ A4 để dễ đọc. DOCX/HTML/TXT không lưu sẵn ngắt trang nên số dòng là ước lượng; bảng dài được cắt theo hàng. */
export function paginate(blocks: PreviewBlock[]): PreviewBlock[][] {
  const pages: PreviewBlock[][] = [[]];
  let used = 0;
  const limit = blocks.some(block => block.word) ? Infinity : PAGE_LINES;
  const jump = () => { if (pages.at(-1)!.length) pages.push([]); used = 0; };
  const turn = () => {
    const page = pages.at(-1)!, heading = page.length > 1 && page.at(-1)!.kind === 'h' ? page.pop()! : null; // không để tiêu đề trơ ở cuối trang
    pages.push(heading ? [heading] : []);
    used = heading ? lines(heading.text, 65) + 0.5 : 0;
  };
  for (const block of blocks) {
    if (block.newPage) jump();
    if (block.rows) {
      let rows: Cell[][] = [];
      const put = () => { if (rows.length) pages.at(-1)!.push({ ...block, rows }); rows = []; };
      for (const [index, row] of block.rows.entries()) {
        if (block.breaks?.includes(index)) { put(); jump(); }
        else if (used && used + rowLines(row) > limit) { put(); turn(); }
        rows.push(row);
        used += rowLines(row);
      }
      put();
      continue;
    }
    const cost = lines(block.text, block.kind === 'h' ? 65 : 85) + (block.note ? 2 : 0.5);
    if (used && used + cost > limit) turn();
    pages.at(-1)!.push(block);
    used += cost;
  }
  return pages;
}

