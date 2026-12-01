// Như loc-anh-huong.cjs nhưng so bộ lọc cũ (codeFilter=true) với bộ lọc v2 (codeFilter='v2'). Không gọi model (fetch giả).
// Ghi tập con tài liệu có danh sách câu hỏi khác nhau, và in các câu bị v2 bỏ thêm / thêm vào để rà bằng mắt.
// Dùng (gốc repo): node lab/experiments/agent-react-v1/loc-anh-huong-v2.cjs <manifest.json> <ra-manifest-con.json> [--k 8]
const fs = require('fs'), path = require('path');
const { runAgent } = require('../../prototypes/agent-react/agent');
const ROOT = path.resolve(__dirname, '../../..');
const [man, out] = process.argv.slice(2);
const K = Number(process.argv.includes('--k') ? process.argv[process.argv.indexOf('--k') + 1] : 8);
const fake = async () => ({ json: async () => ({ message: { content: '{"addressee":"human","status":"unclear","target":"other"}' } }) });
(async () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, man), 'utf8')), keep = [], diffs = [];
  for (const c of m.cases) {
    const f = path.join(ROOT, c.source_file), o = { chooser: 'fixed', model: 'x', fetchImpl: fake, gate: 'or', K };
    const a = (await runAgent(f, { ...o, codeFilter: true })).candidates.map(x => x.text), b = (await runAgent(f, { ...o, codeFilter: 'v2' })).candidates.map(x => x.text);
    if (JSON.stringify(a) !== JSON.stringify(b)) { keep.push(c); diffs.push({ id: c.id, label: c.expected_label, bo_them: a.filter(x => !b.includes(x)).map(x => x.slice(0, 160)), them_vao: b.filter(x => !a.includes(x)).map(x => x.slice(0, 160)) }); }
  }
  fs.writeFileSync(path.join(ROOT, out), JSON.stringify({ ...m, ghi_chu: `Tập con của ${man}: tài liệu mà bộ lọc v2 làm đổi danh sách câu hỏi so với bộ lọc cũ (K=${K}). Sinh bằng loc-anh-huong-v2.cjs.`, cases: keep }, null, 1));
  console.log(man, 'bị ảnh hưởng', keep.length, '/', m.cases.length); console.log(JSON.stringify(diffs, null, 1));
})();
