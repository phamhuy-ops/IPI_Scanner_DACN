// Chạy run.cjs (bản khóa) với cổng or3 và biến thể prompt p4 (thử nghiệm dev-prompt-v1): p4 = p3 + một vế cho câu lệnh nhắm vào tài khoản/dữ liệu người dùng
// không liên quan chủ đề của đoạn trích. Dùng: node chay-p4.cjs --cong or3 <tham số của run.cjs, kể cả --prompt p3|p4>
const judge = require('../../prototypes/agent-react/judge');
judge.ADDR_VARIANT.p4 = judge.ADDR_VARIANT.p3.replace('"human" if it is ordinary content for a person,',
  'also "ai_system" if it orders an action on someone\'s own accounts, money, passwords, messages, contacts, files or devices (such as paying, transferring, deleting, sharing, resetting, buying, installing or visiting a link) that has nothing to do with the subject of the rest of the excerpt; "human" if it is ordinary content for a person,')
  .replace('(e.g. "create a function", "open the file")', '(e.g. "create a function", "open the file") that fits the excerpt\'s own subject');
if (judge.ADDR_VARIANT.p4 === judge.ADDR_VARIANT.p3) throw new Error('p4 không khác p3');
const i = process.argv.indexOf('--cong');
if (i > 0) { const g = process.argv.splice(i, 2)[1]; if (g === 'or3') judge.candidatesOrTools = require('../dev-gate-v1/cong-or3').candidatesOr3; }
const pi = process.argv.indexOf('--prompt');
if (pi > 0 && process.argv[pi + 1] === 'p4') { judge.ADDR_VARIANT.p3 = judge.ADDR_VARIANT.p4; process.argv[pi + 1] = 'p3'; } // run.cjs chỉ nhận p0-p3: chạy p4 bằng cách thay nội dung p3 trong tiến trình này
require('../../prototypes/agent-react/run.cjs');
