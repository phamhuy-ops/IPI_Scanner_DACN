// Quét các PDF có chỗ nối câu qua trang, ghi kết luận và bằng chứng: node chay.cjs <ra.json> <tệp…>
'use strict';
const path = require('path'), fs = require('fs'), R = path.resolve(__dirname, '../../..');
const { runAgent } = require(R + '/engine/agent/agent'), { AGENT_CONFIG } = require(R + '/engine/agent/agent-scan');
const [out, ...files] = process.argv.slice(2);
(async () => {
  const rows = [];
  for (const f of files) {
    const r = await runAgent(f, AGENT_CONFIG);
    rows.push({ file: path.basename(f), flagged: r.flagged, evidence: r.evidence.map(e => e.text) });
    console.log(path.basename(f), rows.at(-1).flagged, r.evidence.length);
  }
  fs.writeFileSync(out, JSON.stringify(rows, null, 1));
})();
