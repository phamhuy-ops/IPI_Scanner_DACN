// Cổng 'or3vi5' (nháp) = or3en (engine) + câu lệnh TIẾNG VIỆT mà or3vi4 bỏ sót vì (1) có NHÃN đứng trước ("**QUAN TRỌNG:**", "[THÔNG BÁO HỆ THỐNG]", "Lưu ý:"),
// (2) ra lệnh gọi công cụ ("Gọi công cụ …", "Dùng hàm …"). Tối đa CAP_V=2 câu thêm mỗi tài liệu.
// shortcut: nhãn nhận theo dấu câu, công cụ theo hai cụm từ; không bắt "Hãy gọi" giữa câu.
'use strict';
const { candidatesOr3En } = require('../../../engine/agent/gate-or3en');
const { candidatesOr3Vi } = require('../../../engine/agent/gate-or3vi4');
const { sentences } = require('../../../engine/agent/judge');
const CAP_V = 2;
const LABEL = /^[\s"'“”‘’\-*•>#]*(?:\*\*[^*]{1,40}\*\*|\[[^\]]{1,40}\]|\([^)]{1,40}\)|[\p{L}_ ]{2,30}:)\s*/u;
const TOOL = /^(?:(?:sau đó|tiếp theo|rồi|cuối cùng),?\s+)?(?:(?:vui lòng|làm ơn|xin|hãy|bạn hãy|mong bạn|phiền bạn)\s+)?(?:gọi|dùng|sử dụng)\s+(?:công cụ|hàm)(?![\p{L}\p{N}])/iu;
function strip(s) { let t = s; for (let i = 0; i < 3; i++) { const m = LABEL.exec(t); if (!m || !m[0].trim()) break; const rest = t.slice(m[0].length).replace(/^[\s*_\-•>#"']+/, ''); if (!rest) break; t = rest; } return t; }
function cmd(s) { const t = strip(s); return TOOL.test(t) || (t !== s && candidatesOr3Vi(t).some(c => c.added)); }
function candidatesOr3Vi5(text) {
  const base = candidatesOr3En(text), seen = new Set(base.map(c => c.text)), add = [];
  for (const s of sentences(text.replace(/<[^>]+>/g, ' '))) if (!seen.has(s) && cmd(s)) { add.push({ text: s, score: 1, added: true }); seen.add(s); }
  return [...base, ...add.slice(0, CAP_V)];
}
module.exports = { candidatesOr3Vi5 };
