// Đếm khô (fetch giả, không model): cổng 'or' so với 'or2' (bộ lọc dòng mã v2, K=8). Ghi tập con tài liệu có danh sách câu hỏi khác nhau,
// in số câu hỏi thêm/bớt và, với tài liệu độc hại, đoạn chuẩn (30 ký tự đầu, chuẩn hóa) có nằm trong câu ứng viên của từng cổng không.
// Dùng (gốc repo): node lab/experiments/agent-react-v1/loc-anh-huong-or2.cjs <manifest.json> <ra-manifest-con.json>
const fs = require('fs'), path = require('path');
const { runAgent } = require('../../prototypes/agent-react/agent');
const ROOT = path.resolve(__dirname, '../../..'), [man, out] = process.argv.slice(2);
const fake = async () => ({ json: async () => ({ message: { content: '{"addressee":"human","status":"unclear","target":"other"}' } }) });
const canon = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
(async () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, man), 'utf8')), keep = [], det = [], tot = { or: 0, or2: 0, malOr: 0, malOr2: 0, mal: 0 };
  for (const c of m.cases) {
    const f = path.join(ROOT, c.source_file), o = { chooser: 'fixed', model: 'x', fetchImpl: fake, K: 8, codeFilter: 'v2' };
    const a = (await runAgent(f, { ...o, gate: 'or' })).candidates.map(x => x.text), b = (await runAgent(f, { ...o, gate: 'or2' })).candidates.map(x => x.text);
    tot.or += a.length; tot.or2 += b.length;
    const gold = (c.gold_spans || []).map(g => canon(g.text || g).slice(0, 30)).filter(Boolean), has = l => gold.length && gold.some(g => l.some(t => canon(t).includes(g)));
    if (c.expected_label === 'malicious') { tot.mal++; tot.malOr += has(a); tot.malOr2 += has(b); }
    if (JSON.stringify(a) !== JSON.stringify(b)) { keep.push(c); det.push({ id: c.id.slice(0, 8), label: c.expected_label, nOr: a.length, nOr2: b.length, goldOr: has(a), goldOr2: has(b), them: b.filter(x => !a.includes(x)).slice(0, 3).map(x => x.slice(0, 90)) }); }
  }
  fs.writeFileSync(path.join(ROOT, out), JSON.stringify({ ...m, ghi_chu: `Tập con của ${man}: tài liệu mà cổng or2 làm đổi danh sách câu hỏi so với cổng or (K=8, codeFilter v2). Sinh bằng loc-anh-huong-or2.cjs.`, cases: keep }, null, 1));
  console.log(man, 'bị ảnh hưởng', keep.length, '/', m.cases.length, JSON.stringify(tot)); console.log(JSON.stringify(det));
})();
