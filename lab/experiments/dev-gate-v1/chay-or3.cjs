// Chạy run.cjs của agent (bản khóa, không sửa) nhưng thay cổng or2 bằng or3 (thử nghiệm dev-gate-v1) bằng cách đổi hàm trong judge trước khi nạp agent.
// Dùng: node lab/experiments/dev-gate-v1/chay-or3.cjs --gate or2 <các tham số của run.cjs>   (--cong or3 để dùng cổng mới; bỏ --cong = or2 y hệt)
const i = process.argv.indexOf('--cong');
if (i > 0) { const g = process.argv.splice(i, 2)[1]; if (g === 'or3') require('../../prototypes/agent-react/judge').candidatesOrTools = require('./cong-or3').candidatesOr3; else if (g !== 'or2') throw new Error('cổng lạ: ' + g); }
require('../../prototypes/agent-react/run.cjs');
