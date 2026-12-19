// Hồi quy bằng mã ứng dụng: node chay.cjs cu|moi <ra.json>. "cu" = cấu hình trước (or3en, lọc v3), "moi" = AGENT_CONFIG hiện hành. OLLAMA_PORT đổi cổng máy chủ.
if (process.env.OLLAMA_PORT) { const f0 = globalThis.fetch; globalThis.fetch = (u, o) => f0(String(u).replace(':11434', ':' + process.env.OLLAMA_PORT), o); }
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../../..');
const { runAgent } = require(R + '/engine/agent/agent'), { AGENT_CONFIG } = require(R + '/engine/agent/agent-scan');
const [arm, out] = process.argv.slice(2), cfg = arm === 'cu' ? { ...AGENT_CONFIG, gate: 'or3en', codeFilter: 'v3' } : AGENT_CONFIG;
(async () => {
  const rows = [];
  for (const c of require(R + '/data/manifests/hoi-quy-vi5-v4.json').cases) {
    const row = await runAgent(path.join(R, c.source_file), { ...cfg }); row.id = c.id; rows.push(row); fs.writeFileSync(out, JSON.stringify(rows, null, 1));
    console.log(c.id, 'gắn cờ', row.flagged, `${row.ms}ms`);
  }
})();
