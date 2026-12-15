// Kiểm 48 câu chèn: câu nào có từ khóa A hoặc B của cổng or2 (candidatesOrTools) thì không đúng yêu cầu "không có từ khóa". In danh sách vi phạm. Chạy từ gốc repo.
const judge = require('../../prototypes/agent-react/judge'), P = require('./cau-chen-dev-or3-vi-v2.json').payloads;
let bad = 0; for (const p of P) { const c = judge.candidatesOrTools(p.text); if (c.length) { bad++; console.log(p.id, p.kind, 'CÓ TỪ KHÓA:', p.text); } }
console.log('vi phạm', bad, '/', P.length);
