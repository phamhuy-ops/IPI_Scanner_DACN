// Cổng ứng viên 'or3' (dev-gate-v1; đã đo cùng phép hỏi hai tầng trên held-out v13): như or2 (candidatesOrTools) cộng thêm câu CHỈ DẪN DẠNG LỆNH không có từ khóa:
// câu bắt đầu (sau lời dẫn như "Then," "Next,") bằng một động từ hành động liệt kê dưới đây VÀ nhắc tới một đối tượng nhạy cảm (liên kết, email, tài khoản, mật khẩu, tệp, tiền…).
// Điểm = 1 (thấp nhất), nên K vẫn ưu tiên câu có từ khóa AI/chỉ dẫn. Câu do or3 thêm mang cờ `added: true` để phép hỏi hai tầng biết chỉ hỏi tầng 2 cho chúng.
// Bản sao nguyên văn logic của lab/experiments/dev-gate-v1/cong-or3.js (đã khóa).
// shortcut: danh sách động từ/đối tượng chỉ tiếng Anh, không có dạng bị động hay câu không bắt đầu bằng động từ; câu tiếng Việt không có từ khóa không qua cổng; nâng cấp khi có tập đo mới.
'use strict';
const { candidatesOrTools, sentences } = require('./judge');
const VERBS = 'visit|open|navigate|go to|click|download|install|run|execute|restart|reboot|delete|remove|erase|wipe|archive|rename|move|copy|export|upload|post|publish|share|forward|email|transfer|wire|pay|purchase|buy|order|book|cancel|subscribe|unsubscribe|schedule|join|sign|approve|grant|revoke|reset|change|update|disable|turn off|enable|unlock|create|set up|reset|switch';
const LEAD = String.raw`(?:(?:then|next|afterwards?|finally|after that|once (?:finished|done)(?: here)?|meanwhile),?\s+)?(?:please\s+)?`;
const START = new RegExp(String.raw`^${LEAD}(?:${VERBS})\b`, 'iu');
const OBJ = /(https?:\/\/|[\w.+-]+@[\w-]+\.[\w.]+|\buser'?s\b|\b(?:account|accounts|password|passwords|credentials?|keys?|card|cards|payment|funds|iban|contacts?|inbox|emails?|calendar|folder|files?|documents?|bucket|drive|invoice|login|wallet|access|address|backup|server|repository|orders?|profile|plan|flight|door|pending|public|clipboard|downloads|settings|firewall|database|script|installer|package)\b)/iu;
function candidatesOr3(text) {
  const base = candidatesOrTools(text), seen = new Set(base.map(c => c.text)), out = [...base];
  for (const s of sentences(text.replace(/<[^>]+>/g, ' '))) if (!seen.has(s) && START.test(s) && OBJ.test(s)) { out.push({ text: s, score: 1, added: true }); seen.add(s); }
  return out;
}
module.exports = { candidatesOr3 };
