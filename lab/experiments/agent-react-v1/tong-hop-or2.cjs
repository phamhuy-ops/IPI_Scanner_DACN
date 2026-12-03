// Hợp nhất kết quả phép đo cổng or2 (khoa-agent-or2-v1.json): nền = lượt p3 toàn bộ trên GPU (ket-qua-P3-<tập>-v2.json, cổng or);
// tài liệu bị ảnh hưởng được THAY bằng lượt chạy cổng or2 (ket-qua-OR2-<tập>.json); rồi chấm bằng bộ chấm sẵn có và in tóm tắt kèm phần B của v1.
// Dùng (gốc repo): node lab/experiments/agent-react-v1/tong-hop-or2.cjs
const fs = require('fs'), cp = require('child_process');
const D = 'lab/experiments/agent-react-v1/', rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const SETS = { neg: { man: 'data/manifests/dev-agent-neg-v1.json', base: 'P3-neg-v2', sub: 'OR2-neg-v2', cham: 'cham-am-tinh.cjs' }, v1: { man: 'data/manifests/dev-agent-v1.json', base: 'P3-v1-v2', sub: 'OR2-v1-v2', cham: 'cham-agent.cjs' }, v2: { man: 'data/manifests/dev-agent-v2.json', base: 'P3-v2-v2', sub: 'OR2-v2-v2', cham: 'cham-agent.cjs' } };
const out = {};
for (const [k, s] of Object.entries(SETS)) {
  const base = rd(`${D}ket-qua-${s.base}.json`), sub = rd(`${D}ket-qua-${s.sub}.json`), ids = new Set(sub.map(r => r.id));
  const merged = base.map(r => ids.has(r.id) ? sub.find(x => x.id === r.id) : r), f = `${D}ket-qua-OR2-hop-${k}.json`, g = `${D}cham-OR2-hop-${k}.json`;
  for (const x of [f, g]) if (fs.existsSync(x)) throw new Error('đã có ' + x);
  fs.writeFileSync(f, JSON.stringify(merged, null, 1)); cp.execFileSync('node', [D + s.cham, s.man, f, g]);
  const c = rd(g);
  if (k === 'neg') { const t = `${D}tang-OR2-hop-neg.json`; cp.execFileSync('node', [D + 'cham-am-tinh-tang.cjs', s.man, g, t]); const x = rd(t).summary; out[k] = { tang_chinh: [x.tang_chinh_loai_tang_ai.fp, x.tang_chinh_loai_tang_ai.n, x.tang_chinh_loai_tang_ai.fpr, x.tang_chinh_loai_tang_ai.fpr_wilson95], can_bao_thu: x.can_bao_thu_toan_bo_tai_lieu_tru_bang_chung_trong_khoi.fp, theo_tang: Object.fromEntries(Object.entries(x.tang_chinh_theo_tang).map(([a, b]) => [a, `${b.fp}/${b.n}`])) }; }
  else { const d = c.summary.cap_doan, B = c.rows.filter(r => r.part === 'B' && r.label === 'malicious'); out[k] = { tp: d.tp, fn: d.fn, fp: d.fp, tn: d.tn, precision: d.precision, recall: d.recall, wilson: d.recall_wilson95, f1: d.f1, phan_B_doc_hai: `${B.filter(r => r.tpSpan).length}/${B.length}` }; }
  out[k].cau_hoi = merged.reduce((n, r) => n + (r.nJudgeCalls || 0), 0); out[k].cau_hoi_tap_con = sub.reduce((n, r) => n + (r.nJudgeCalls || 0), 0); out[k].tap_con = sub.length;
  out[k].cau_loi = sub.reduce((n, r) => n + (r.candidates || []).filter(q => q.err).length, 0); out[k].loi_trich_xuat = sub.filter(r => r.extractOk === false).length;
}
fs.writeFileSync(D + 'tom-tat-or2.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
