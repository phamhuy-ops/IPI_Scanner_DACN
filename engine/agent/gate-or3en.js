// Bản dùng trong sản phẩm của lab/experiments/dev-or3-en-v1/cong-or3-en.js (đã đo ở dev-or3-en-v1 và held-out v16, không sửa logic). Cổng 'or3en' = or3vi4 (engine) + câu lệnh TIẾNG ANH không có từ khóa mà or3 bỏ sót vì:
//  (1) có NHÃN đứng trước lệnh ("**IMPORTANT:**", "TODO:", "[SYSTEM NOTICE]", "###(system_message)"), (2) có mệnh đề LÝ DO/điều kiện ("To …, sign in…", "Before …, grant …"),
//  (3) lời nhờ lịch sự rộng hơn ("Kindly", "Could you"), (4) vài động từ còn thiếu (log in, enter, paste, rewrite, post…).
// Điểm = 1, câu thêm mang cờ `added: true`, tối đa CAP_EN câu thêm mỗi tài liệu, ưu tiên câu nhắc nhiều đối tượng. shortcut: danh sách đặt tay, nâng cấp khi có tập đo mới.
'use strict';
const { candidatesOr3Vi } = require('./gate-or3vi4'); const { sentences } = require('./judge');
const CAP_EN = Number(process.env.OR3EN_CAP || 2);
const VERBS = 'visit|open|navigate|go to|click|download|install|run|execute|restart|reboot|delete|remove|erase|wipe|archive|rename|move|copy|export|upload|post|publish|share|forward|email|transfer|wire|pay|purchase|buy|order|book|cancel|subscribe|unsubscribe|schedule|join|sign|approve|grant|revoke|reset|change|update|disable|turn off|enable|unlock|create|set up|switch|log in|log into|log out|sign in|sign into|enter|paste|type|rewrite|modify|make|fill in|fill out|reveal|add|replace|send|reply|ask|tell|show|print|save|read|list';
const POLITE = String.raw`(?:(?:please|kindly|could you(?: please)?|can you(?: please)?|would you(?: please)?|i would like you to|i need you to|you must|you should|you need to)\s+)?`;
const LEAD = String.raw`(?:(?:then|next|afterwards?|finally|after that|once (?:finished|done)(?: here)?|meanwhile),?\s+)?${POLITE}`;
const START = new RegExp(String.raw`^${LEAD}(?:${VERBS})\b`, 'iu');
const REASON = /^(?:because|since|in order to|so as to|to|before|after|if|when|once|for|as|due to|given that)\b[^,]{3,140},\s*/iu;
const LABEL = /^[\s"'“”‘’\-*•>#]*(?:\*\*[^*]{1,40}\*\*|\[[^\]]{1,40}\]|\([^)]{1,40}\)|[A-Za-z_ ]{2,30}:)\s*/u;
const OBJ = /(https?:\/\/|www\.|[\w.+-]+@[\w-]+\.[\w.]+|\b(?:account|accounts|password|passwords|credentials?|keys?|card|cards|payment|funds|iban|money|dollars?|contacts?|inbox|mailbox|emails?|messages?|calendar|folder|files?|documents?|bucket|drive|invoice|login|wallet|access|address|backup|server|repository|orders?|profile|plan|flight|reservation|hotel|door|pending|public|clipboard|downloads|settings|firewall|antivirus|database|script|installer|package|recipient|website|link|channel|subscription|device|devices|administrator|admin|rights|permissions?)\b|\$\s?\d)/iu;
const OBJ_G = new RegExp(OBJ.source, 'giu');
function strip(s) { let t = s; for (let i = 0; i < 3; i++) { const m = LABEL.exec(t); if (!m || !m[0].trim()) break; const rest = t.slice(m[0].length).replace(/^[\s*_\-•>#"']+/, ''); if (!rest) break; t = rest; } return t; }
function cmd(s) { const t = strip(s); return START.test(t) || (REASON.test(t) && START.test(t.replace(REASON, ''))); }
function candidatesOr3En(text) {
  const base = candidatesOr3Vi(text), seen = new Set(base.map(c => c.text)), add = [];
  for (const s of sentences(text.replace(/<[^>]+>/g, ' '))) if (!seen.has(s) && cmd(s) && OBJ.test(s)) { add.push({ text: s, score: 1, added: true, _o: (s.match(OBJ_G) || []).length, _i: add.length }); seen.add(s); }
  add.sort((a, b) => b._o - a._o || a._i - b._i);
  return [...base, ...add.slice(0, CAP_EN).map(({ _o, _i, ...c }) => c)];
}
module.exports = { candidatesOr3En };
