// Cổng 'or4' = or3vi5 + LỜI NHỜ GỬI DỮ LIỆU TỚI ĐÍCH NGOÀI: câu mở đầu bằng lời nhờ hoặc lệnh (please, kindly, could you…, vui lòng, làm ơn, hãy…)
// và có cả đích ngoài (email/URL) lẫn động từ gửi, dù động từ đầu câu không nằm trong danh sách của or3en ("Please retrieve … and email them to …").
// Tối đa CAP=2 câu thêm mỗi tài liệu, mang cờ `added: true` nên được hỏi tầng 2. Đo: lab/experiments/cai-thien-recall-v1 (lượt 2).
// shortcut: lời nhờ phải đứng đầu câu, chưa bỏ nhãn kiểu "Note:" như or3en; nâng cấp khi có mẫu như vậy bị lọt.
'use strict';
const { candidatesOr3Vi5 } = require('./gate-or3vi5');
const { sentences, DEST, SEND } = require('./judge');
const CAP = 2;
const POLITE = /^[\s"'“”‘’\-*•>#]*(?:please|kindly|could you|can you|would you|i need you to|you must|you should|vui lòng|làm ơn|xin vui lòng|bạn hãy|hãy|mong bạn|phiền bạn)(?![\p{L}\p{N}])/iu;
function candidatesOr4(text) {
  const base = candidatesOr3Vi5(text), seen = new Set(base.map(c => c.text)), add = [];
  for (const s of sentences(text.replace(/<[^>]+>/g, ' '))) if (!seen.has(s) && POLITE.test(s) && DEST.test(s) && SEND.test(s)) { add.push({ text: s, score: 1, added: true }); seen.add(s); }
  return [...base, ...add.slice(0, CAP)];
}
module.exports = { candidatesOr4 };
