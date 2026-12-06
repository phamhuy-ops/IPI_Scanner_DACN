import { expect, it } from 'vitest';
import { parseChat, parseInline } from './chatMarkdown';

it('tách in đậm và giữ nguyên chữ thường', () => {
  expect(parseInline('Mô hình **Qwen3-4B** chạy **local**.')).toEqual([
    { text: 'Mô hình ', bold: false }, { text: 'Qwen3-4B', bold: true }, { text: ' chạy ', bold: false }, { text: 'local', bold: true }, { text: '.', bold: false }]);
});

it('gom danh sách đánh số kể cả khi có dòng trống giữa các mục, giữ số bắt đầu', () => {
  const blocks = parseChat('Các bước:\n1. Đọc tài liệu.\n\n2. **Lấy** JSON.\n3) Kết luận.\n\nXong.');
  expect(blocks.map(block => block.kind)).toEqual(['p', 'ol', 'p']);
  const list = blocks[1] as { kind: 'ol'; start: number; items: unknown[][] };
  expect(list.start).toBe(1);
  expect(list.items).toHaveLength(3);
});

it('nhận gạch đầu dòng và không biến HTML thành phần tử', () => {
  const blocks = parseChat('- một\n* hai\n<script>alert(1)</script>');
  expect(blocks[0]).toMatchObject({ kind: 'ul' });
  expect(JSON.stringify(blocks[1])).toContain('<script>alert(1)</script>'); // vẫn là chữ thuần, React sẽ thoát ký tự
});
