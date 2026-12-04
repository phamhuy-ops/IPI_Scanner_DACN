// Chạy agent trên một manifest; ghi kết quả từng tài liệu ra tệp JSON (chạy tiếp được: tài liệu đã xong được bỏ qua).
// Chỉ dùng id và source_file của manifest, không đọc nhãn, nhóm hay đoạn chuẩn.
// Dùng (gốc repo): node lab/prototypes/agent-react/run.cjs --manifest <m.json> --out <ra.json> --chooser model|random|fixed [--model <tên>] [--gate and|or|or2] [--prompt p0|p1|p2|p3] [--code-filter on|off] [--k 8] [--max-steps 6] [--seed 42] [--limit N]
const fs = require('fs'), path = require('path');
const { runAgent } = require('./agent');
const ROOT = process.cwd();
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const chooser = arg('chooser', 'fixed'), out = arg('out'), model = arg('model');
const codeFilter = { on: true, v2: 'v2', v3: 'v3' }[arg('code-filter', 'off')] || false, prompt = arg('prompt', 'p0'), gate = arg('gate', 'and'), K = Number(arg('k', 8)), maxSteps = Number(arg('max-steps', 6)), seed = Number(arg('seed', 42)), limit = Number(arg('limit', Infinity));
if (!out || !arg('manifest') || !['model', 'random', 'fixed'].includes(chooser) || !['and', 'or', 'or2'].includes(gate) || !['p0', 'p1', 'p2', 'p3'].includes(prompt) || (chooser === 'model' && !model)) {
  console.error('Cần --manifest, --out, --chooser model|random|fixed (và --model khi chooser=model)'); process.exit(1);
}
(async () => {
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, arg('manifest')), 'utf8'));
  const rows = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : []; const done = new Set(rows.map(r => r.id));
  let n = 0;
  for (const c of man.cases) {
    if (done.has(c.id)) continue;
    if (n++ >= limit) break;
    const row = await runAgent(path.join(ROOT, c.source_file), { chooser, model, K, maxSteps, seed, gate, prompt, codeFilter });
    row.id = c.id; rows.push(row); fs.writeFileSync(out, JSON.stringify(rows, null, 1));
    console.log(c.id, row.chooser, 'bước', row.steps.length, 'gắn cờ', row.flagged, `${row.ms}ms`);
  }
})();
