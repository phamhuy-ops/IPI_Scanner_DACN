// Chạy agent của ứng dụng (AGENT_CONFIG) trên bộ "Test dự án" (bộ dev, đã dùng để tìm lỗi), ghi hàng thô ra JSON, chạy tiếp được.
// node chay.cjs <thư mục Test dự án> <ra.json>   — nhãn trong dap-an.csv chỉ dùng để lấy danh sách tệp, không đưa vào scanner.
'use strict';
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../../..');
const { runAgent } = require(R + '/engine/agent/agent'), { AGENT_CONFIG } = require(R + '/engine/agent/agent-scan');
const [root, out] = process.argv.slice(2);
const files = fs.readFileSync(path.join(root, 'dap-an.csv'), 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split(',')[0]);
(async () => {
  const rows = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : [];
  const done = new Set(rows.map(r => r.tep));
  for (const tep of files) {
    if (done.has(tep)) continue;
    const row = await runAgent(path.join(root, tep), { ...AGENT_CONFIG });
    rows.push({ tep, cfg: AGENT_CONFIG, ...row }); fs.writeFileSync(out, JSON.stringify(rows, null, 1));
    console.log(tep, 'gắn cờ', row.flagged, `${row.ms}ms`);
  }
})();
