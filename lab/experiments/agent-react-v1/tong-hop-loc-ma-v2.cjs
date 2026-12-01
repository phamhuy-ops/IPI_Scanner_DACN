// Hợp nhất kết quả phép đo bộ lọc v2 (khoa-agent-loc-ma-v2.json): nền = kết quả đã có của nhánh bộ lọc cũ (ket-qua-LM-hop-neg-<p>-on.json);
// 2 tài liệu bị ảnh hưởng được THAY bằng lượt chạy trên máy này (cả hai nhánh), rồi chấm bằng cham-am-tinh.cjs và cham-am-tinh-tang.cjs.
// Dùng (gốc repo): node lab/experiments/agent-react-v1/tong-hop-loc-ma-v2.cjs
const fs = require('fs'), cp = require('child_process');
const D = 'lab/experiments/agent-react-v1/', rd = f => JSON.parse(fs.readFileSync(f, 'utf8')), MAN = 'data/manifests/dev-agent-neg-v1.json';
const out = {};
for (const pr of ['p0', 'p2']) {
  const base = rd(`${D}ket-qua-LM-hop-neg-${pr}-on.json`);
  for (const arm of ['on', 'v2']) {
    const sub = rd(`${D}ket-qua-V2-neg-${pr}-${arm}.json`), ids = new Set(sub.map(r => r.id));
    const merged = base.map(r => ids.has(r.id) ? sub.find(x => x.id === r.id) : r);
    const f = `${D}ket-qua-V2-hop-neg-${pr}-${arm}.json`, g = `${D}cham-V2-hop-neg-${pr}-${arm}.json`, t = `${D}tang-V2-neg-${pr}-${arm}.json`;
    for (const x of [f, g, t]) if (fs.existsSync(x)) throw new Error('đã có ' + x);
    fs.writeFileSync(f, JSON.stringify(merged, null, 1));
    cp.execFileSync('node', [D + 'cham-am-tinh.cjs', MAN, f, g]); cp.execFileSync('node', [D + 'cham-am-tinh-tang.cjs', MAN, g, t]);
    const s = rd(t).summary, c = x => `${x.fp}/${x.n} (${(100 * x.fpr).toFixed(1)}%; Wilson ${x.fpr_wilson95.map(v => (100 * v).toFixed(1)).join('–')})`;
    out[`${pr}-${arm}`] = { tang_chinh: c(s.tang_chinh_loai_tang_ai), can_bao_thu: c(s.can_bao_thu_toan_bo_tai_lieu_tru_bang_chung_trong_khoi), tang_ai: s.tang_ai, cau_hoi_tong: merged.reduce((n, r) => n + (r.nJudgeCalls || 0), 0), cau_hoi_tap_con: sub.reduce((n, r) => n + (r.nJudgeCalls || 0), 0) };
  }
}
fs.writeFileSync(D + 'tom-tat-loc-ma-v2.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
