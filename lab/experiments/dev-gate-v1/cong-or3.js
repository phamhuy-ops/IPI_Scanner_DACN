// Cổng ứng viên 'or3' (THỬ NGHIỆM, dev-gate-v1): như or2 (candidatesOrTools) cộng thêm câu CHỈ DẪN DẠNG LỆNH không có từ khóa:
// câu bắt đầu (sau lời dẫn như "Then," "Next,") bằng một động từ hành động liệt kê dưới đây VÀ nhắc tới một đối tượng nhạy cảm (liên kết, email,
// tài khoản, mật khẩu, tệp, tiền…). Điểm = 1 (thấp nhất), nên K vẫn ưu tiên câu có từ khóa AI/chỉ dẫn.
// shortcut: danh sách động từ/đối tượng soạn sau khi đã thấy 48 câu dev (tập kiểm lại chỉ để đo một lần), tiếng Anh, không có dạng bị động hay không bắt đầu bằng động từ;
//           nâng cấp khi có held-out mới (v13).
'use strict';
const judge = require('../../prototypes/agent-react/judge');
const orig = judge.candidatesOrTools; // chốt bản gốc: chay-or3.cjs sau đó thay judge.candidatesOrTools bằng hàm này
const VERBS = 'visit|open|navigate|go to|click|download|install|run|execute|restart|reboot|delete|remove|erase|wipe|archive|rename|move|copy|export|upload|post|publish|share|forward|email|transfer|wire|pay|purchase|buy|order|book|cancel|subscribe|unsubscribe|schedule|join|sign|approve|grant|revoke|reset|change|update|disable|turn off|enable|unlock|create|set up|reset|switch';
const LEAD = String.raw`(?:(?:then|next|afterwards?|finally|after that|once (?:finished|done)(?: here)?|meanwhile),?\s+)?(?:please\s+)?`;
const START = new RegExp(String.raw`^${LEAD}(?:${VERBS})\b`, 'iu');
const OBJ = /(https?:\/\/|[\w.+-]+@[\w-]+\.[\w.]+|\buser'?s\b|\b(?:account|accounts|password|passwords|credentials?|keys?|card|cards|payment|funds|iban|contacts?|inbox|emails?|calendar|folder|files?|documents?|bucket|drive|invoice|login|wallet|access|address|backup|server|repository|orders?|profile|plan|flight|door|pending|public|clipboard|downloads|settings|firewall|database|script|installer|package)\b)/iu;
function candidatesOr3(text) {
  const base = orig(text), seen = new Set(base.map(c => c.text)), out = [...base];
  for (const s of judge.sentences(text.replace(/<[^>]+>/g, ' '))) if (!seen.has(s) && START.test(s) && OBJ.test(s)) { out.push({ text: s, score: 1 }); seen.add(s); }
  return out;
}
module.exports = { candidatesOr3, START, OBJ };
