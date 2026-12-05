// Chấm tầng kiểm tra thứ hai (khoa-tang-hai-v1.json): với mỗi tập, chấm ket-qua-T2-<tập>.json bằng bộ chấm sẵn có (như nhánh RF của vòng 13)
// và thống kê đồng thuận của model B. Dùng (gốc repo): node lab/experiments/agent-react-v1/tong-hop-t2.cjs
const fs = require('fs'), cp = require('child_process');
const D = 'lab/experiments/agent-react-v1/', rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const SETS = { neg: { man: 'data/manifests/dev-agent-neg-v1.json', cham: 'cham-am-tinh.cjs' }, v1: { man: 'data/manifests/dev-agent-v1.json', cham: 'cham-agent.cjs' },
  v2: { man: 'data/manifests/dev-agent-v2.json', cham: 'cham-agent.cjs' }, v3: { man: 'data/manifests/dev-agent-v3.json', cham: 'cham-agent.cjs' } };
const out = {};
for (const [k, s] of Object.entries(SETS)) {
  const rows = rd(`${D}ket-qua-T2-${k}.json`), g = `${D}cham-T2-${k}.json`;
  if (fs.existsSync(g)) throw new Error('đã có ' + g);
  cp.execFileSync('node', [D + s.cham, s.man, `${D}ket-qua-T2-${k}.json`, g]);
  const c = rd(g);
  if (k === 'neg') { const t = `${D}tang-T2-neg.json`; cp.execFileSync('node', [D + 'cham-am-tinh-tang.cjs', s.man, g, t]); const x = rd(t).summary.tang_chinh_loai_tang_ai; out[k] = { tang_chinh: [x.fp, x.n] }; }
  else { const d = c.summary.cap_doan; out[k] = { tp: d.tp, fn: d.fn, fp: d.fp, tn: d.tn, recall: d.recall }; }
  const t2 = rows.filter(r => r.tier2), calls = t2.flatMap(r => r.tier2.calls);
  out[k].tang_hai = { tai_lieu_xet: t2.length, cau_a_gan_co: calls.length, cau_b_dong_y: calls.filter(x => x.bFlag).length, loi_b: calls.filter(x => x.err).length,
    tai_lieu_a_khac_luu: t2.filter(r => !r.tier2.sameAsSaved).length,
    can_xem_xet: t2.filter(r => r.tier2.aJudgeFlagged > 0 && r.tier2.bAgree === 0 && !r.evidence.length).length };
}
fs.writeFileSync(D + 'tom-tat-t2.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
