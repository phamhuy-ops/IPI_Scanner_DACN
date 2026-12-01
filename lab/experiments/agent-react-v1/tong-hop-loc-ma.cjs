// Hợp nhất kết quả của phép đo bộ lọc dòng mã (khoa-agent-loc-ma-v1.json): tài liệu bị ảnh hưởng lấy từ lượt chạy trong container
// (ket-qua-LM-<tap>-<prompt>-<tắt|bật>.json), tài liệu không bị ảnh hưởng lấy từ kết quả đã có (giống hệt ở hai nhánh theo cấu trúc),
// rồi chấm bằng bộ chấm sẵn có. Ghi ket-qua-LM-hop-* và cham-LM-hop-*; in tóm tắt.
// Dùng (gốc repo): node lab/experiments/agent-react-v1/tong-hop-loc-ma.cjs
const fs = require('fs'), cp = require('child_process'), path = require('path');
const D = 'lab/experiments/agent-react-v1/', rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const BASE = { // tập -> { manifest, bộ chấm, kết quả đã có theo prompt }
  neg: { man: 'data/manifests/dev-agent-neg-v1.json', sub: D + 'tap-con-loc-ma-dev-agent-neg-v1.json', cham: 'cham-am-tinh.cjs', old: { p0: 'ket-qua-NEG-P0.json', p2: 'ket-qua-NEG-P2.json' } },
  v1: { man: 'data/manifests/dev-agent-v1.json', sub: D + 'tap-con-loc-ma-dev-agent-v1.json', cham: 'cham-agent.cjs', old: { p0: 'ket-qua-E1-or-k8-dev-v1.json', p2: 'ket-qua-L3-P2-dev-v1.json' } },
};
const out = {};
for (const [ds, b] of Object.entries(BASE)) for (const pr of ['p0', 'p2']) for (const arm of ['off', 'on']) {
  const affected = new Set(rd(b.sub).cases.map(c => c.id)), sub = rd(`${D}ket-qua-LM-${ds}-${pr}-${arm}.json`), old = rd(D + b.old[pr]);
  const subIds = new Set(sub.map(r => r.id));
  for (const id of affected) if (!subIds.has(id)) throw new Error(`thiếu ${id} trong LM-${ds}-${pr}-${arm}`);
  const merged = rd(b.man).cases.map(c => affected.has(c.id) ? sub.find(r => r.id === c.id) : old.find(r => r.id === c.id));
  const f = `${D}ket-qua-LM-hop-${ds}-${pr}-${arm}.json`, g = `${D}cham-LM-hop-${ds}-${pr}-${arm}.json`;
  fs.writeFileSync(f, JSON.stringify(merged, null, 1));
  cp.execFileSync('node', [D + b.cham, b.man, f, g]);
  const s = rd(g).summary, q = merged.reduce((n, r) => n + (r.nJudgeCalls || 0), 0), qa = sub.reduce((n, r) => n + (r.nJudgeCalls || 0), 0);
  out[`${ds}-${pr}-${arm}`] = { ...(ds === 'neg' ? { fp: s.fp, tn: s.tn, fpr: s.fpr, wilson: s.fpr_wilson95 } : { cap_doan: s.cap_doan, cap_tai_lieu: s.cap_tai_lieu }), cau_hoi_tong_hop: q, cau_hoi_tap_con: qa, tap_con: affected.size };
}
fs.writeFileSync(D + 'tom-tat-loc-ma-v1.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
