// Chạy agent của ENGINE (sản phẩm) trên một manifest với cấu hình cũ (AGENT_CONFIG) hoặc hai tầng (AGENT_CONFIG_2TANG); ghi mỗi tài liệu ra tệp JSON (chạy tiếp được).
// Dùng (gốc repo): node lab/experiments/hoi-quy-hai-tang-v1/chay-engine.cjs <manifest.json> old|new <ra.json>
const fs = require('fs'), path = require('path');
const { runAgent } = require('../../../engine/agent/agent');
const { AGENT_CONFIG_CU, AGENT_CONFIG_2TANG } = require('../../../engine/agent/agent-scan');
const [manifest, which, out] = process.argv.slice(2);
if (!manifest || !['old', 'new'].includes(which) || !out) { console.error('Cần <manifest> old|new <ra.json>'); process.exit(1); }
const cfg = which === 'new' ? AGENT_CONFIG_2TANG : AGENT_CONFIG_CU, ROOT = process.cwd();
(async () => {
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, manifest), 'utf8'));
  const rows = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : []; const done = new Set(rows.map(r => r.id));
  for (const c of man.cases) {
    if (done.has(c.id)) continue;
    const row = await runAgent(path.join(ROOT, c.source_file), { ...cfg });
    row.id = c.id; rows.push(row); fs.writeFileSync(out, JSON.stringify(rows, null, 1));
    console.log(c.id, which, 'bước', row.steps.length, 'gắn cờ', row.flagged, `${row.ms}ms`);
  }
})();
