// Đo lại trên v12 bằng bản agent TRONG SẢN PHẨM (engine/agent, cấu hình AGENT_CONFIG của ứng dụng) để xác nhận khớp bản đã đo (lab/prototypes/agent-react).
// Không dùng nhãn khi chạy. Chạy (gốc repo): node lab/experiments/holdout-v12-doc-lap-v1/do-lai-engine-v12.cjs
const fs = require('fs'), path = require('path');
const { runAgentScan } = require('../../../engine/agent/agent-scan');
const ROOT = path.resolve(__dirname, '../../..'), OUT = path.join(__dirname, 'ket-qua-engine-v12.json');
(async () => {
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifests/holdout-v12.json'), 'utf8'));
  const files = man.cases.map(c => path.join(ROOT, c.source_file));
  const rows = await runAgentScan(files, { onFileDone: (f, r) => console.log(path.basename(f), r.flagged, r.ms) });
  fs.writeFileSync(OUT, JSON.stringify(rows.map((r, i) => ({ id: man.cases[i].id, ...r })), null, 1));
})();
