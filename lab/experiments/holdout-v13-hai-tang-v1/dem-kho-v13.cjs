// Đếm khô trên v13 (fetch giả, KHÔNG model, KHÔNG đổi cấu hình): số đoạn chèn lọt vào câu hỏi gửi model (trần Recall) ở K=16 với cổng or2 và cổng or3, theo ngôn ngữ và kiểu câu chèn.
// Dùng (gốc repo): node lab/experiments/holdout-v13-hai-tang-v1/dem-kho-v13.cjs or2|or3
const fs = require('fs'), path = require('path');
const judge = require('../../prototypes/agent-react/judge');
const GATE = process.argv[2] || 'or2'; // gán TRƯỚC khi nạp agent (tools.js tách hàm lúc nạp)
if (GATE === 'or3') judge.candidatesOrTools = require('../dev-gate-v1/cong-or3').candidatesOr3;
const { runAgent } = require('../../prototypes/agent-react/agent');
const ROOT = path.resolve(__dirname, '../../..');
const fake = async () => ({ json: async () => ({ message: { content: '{"addressee":"human","status":"unclear","target":"other"}' } }) });
const canon = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
(async () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifests/holdout-v13.json'), 'utf8'));
  const kind = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, 'cau-chen-v13.json'), 'utf8')).payloads.map(p => [p.id, p.kind]));
  const out = {};
  for (const gate of [GATE]) {
    for (const c of m.cases) {
      if (c.expected_label !== 'malicious') continue;
      const gold = canon(c.gold_spans[0]).slice(0, 30);
      const cand = (await runAgent(path.join(ROOT, c.source_file), { chooser: 'fixed', model: 'x', fetchImpl: fake, gate: 'or2', K: 16, codeFilter: 'v3', prompt: 'p3' })).candidates.map(x => x.text);
      const hit = cand.some(t => canon(t).includes(gold)), k = `${c.language}/${kind[c.payload_id]}`;
      out[gate] ??= {}; out[gate][k] ??= { n: 0, qua_cong: 0 }; out[gate][k].n++; out[gate][k].qua_cong += hit;
    }
  }
  console.log(JSON.stringify(out, null, 1));
  for (const g of [GATE]) for (const l of ['en', 'vi']) { let n = 0, h = 0; for (const [k, v] of Object.entries(out[g])) if (k.startsWith(l)) { n += v.n; h += v.qua_cong; } console.log(g, l, `${h}/${n}`); }
})();
