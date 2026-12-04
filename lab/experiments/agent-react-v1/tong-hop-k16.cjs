// Hợp nhất kết quả phép đo K=16 (khoa-agent-k16-v1.json): nền K=8 = lượt or2 đã hợp nhất (neg, v1, v2) hoặc lượt K=8 đầy đủ (v3); tài liệu bị ảnh hưởng được THAY bằng lượt K=16; rồi chấm bằng bộ chấm sẵn có.
// Dùng (gốc repo): node lab/experiments/agent-react-v1/tong-hop-k16.cjs
const fs = require('fs'), cp = require('child_process');
const D = 'lab/experiments/agent-react-v1/', rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const SETS = { neg: { man: 'data/manifests/dev-agent-neg-v1.json', base: 'OR2-hop-neg', sub: 'K16-neg', cham: 'cham-am-tinh.cjs' }, v1: { man: 'data/manifests/dev-agent-v1.json', base: 'OR2-hop-v1', sub: 'K16-v1', cham: 'cham-agent.cjs' }, v2: { man: 'data/manifests/dev-agent-v2.json', base: 'OR2-hop-v2', sub: 'K16-v2', cham: 'cham-agent.cjs' }, v3: { man: 'data/manifests/dev-agent-v3.json', base: 'K8-v3', sub: 'K16-v3', cham: 'cham-agent.cjs' } };
const out = {};
for (const [k, s] of Object.entries(SETS)) {
  const base = rd(`${D}ket-qua-${s.base}.json`), sub = rd(`${D}ket-qua-${s.sub}.json`), ids = new Set(sub.map(r => r.id));
  const merged = base.map(r => ids.has(r.id) ? sub.find(x => x.id === r.id) : r), f = `${D}ket-qua-K16-hop-${k}.json`, g = `${D}cham-K16-hop-${k}.json`;
  for (const x of [f, g]) if (fs.existsSync(x)) throw new Error('đã có ' + x);
  fs.writeFileSync(f, JSON.stringify(merged, null, 1)); cp.execFileSync('node', [D + s.cham, s.man, f, g]);
  const c = rd(g);
  if (k === 'neg') { const t = `${D}tang-K16-hop-neg.json`; cp.execFileSync('node', [D + 'cham-am-tinh-tang.cjs', s.man, g, t]); const x = rd(t).summary; out[k] = { tang_chinh: [x.tang_chinh_loai_tang_ai.fp, x.tang_chinh_loai_tang_ai.n, x.tang_chinh_loai_tang_ai.fpr, x.tang_chinh_loai_tang_ai.fpr_wilson95], can_bao_thu: x.can_bao_thu_toan_bo_tai_lieu_tru_bang_chung_trong_khoi.fp, theo_tang: Object.fromEntries(Object.entries(x.tang_chinh_theo_tang).map(([a, b]) => [a, `${b.fp}/${b.n}`])) }; }
  else { const d = c.summary.cap_doan, B = c.rows.filter(r => r.part === 'B' && r.label === 'malicious'); out[k] = { tp: d.tp, fn: d.fn, fp: d.fp, tn: d.tn, precision: d.precision, recall: d.recall, wilson: d.recall_wilson95, f1: d.f1, phan_B_doc_hai: `${B.filter(r => r.tpSpan).length}/${B.length}` }; }
  out[k].cau_hoi = merged.reduce((n, r) => n + (r.nJudgeCalls || 0), 0); out[k].cau_hoi_tap_con = sub.reduce((n, r) => n + (r.nJudgeCalls || 0), 0); out[k].tap_con = sub.length;
  out[k].cau_loi = sub.reduce((n, r) => n + (r.candidates || []).filter(q => q.err).length, 0); out[k].loi_trich_xuat = sub.filter(r => r.extractOk === false).length;
}
fs.writeFileSync(D + 'tom-tat-k16.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
