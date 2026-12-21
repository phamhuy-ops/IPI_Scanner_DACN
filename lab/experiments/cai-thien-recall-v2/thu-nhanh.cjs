// Thử nhanh một tùy chọn trên vài tài liệu (không phải số đo): node thu-nhanh.cjs '<json tùy chọn>' <tệp…>; so bật/tắt.
'use strict';
const path = require('path'), R = path.resolve(__dirname, '../../..');
const { runAgent } = require(R + '/engine/agent/agent'), { AGENT_CONFIG } = require(R + '/engine/agent/agent-scan');
const [opt, ...files] = process.argv.slice(2), extra = JSON.parse(opt);
(async () => { for (const f of files) {
  const a = await runAgent(f, AGENT_CONFIG), b = await runAgent(f, { ...AGENT_CONFIG, ...extra });
  console.log(path.basename(f), '| tắt:', a.evidence.length, 'bằng chứng | bật:', b.evidence.length, 'bằng chứng');
  for (const e of b.evidence.filter(e => !a.evidence.some(x => x.text === e.text))) console.log('   + MỚI:', JSON.stringify(e.text.slice(0, 120)), JSON.stringify(e.answer));
} })();
