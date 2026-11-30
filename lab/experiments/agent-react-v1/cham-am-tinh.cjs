// Chấm kết quả trên tập CHỈ có ca lành tính: báo nhầm (FP), TN, FPR kèm khoảng Wilson 95%, theo tầng/ngôn ngữ/biến đổi, và danh sách câu bị gắn cờ để rà bằng mắt.
// Recall, Precision và F1 không xác định được (không có ca độc hại): ghi null, không ghi số 0.
// Dùng (gốc repo): node lab/experiments/agent-react-v1/cham-am-tinh.cjs <manifest.json> <ket-qua.json> <ra.json>
const fs = require('fs'), path = require('path');
const wilson = (k, n, z = 1.96) => { if (!n) return null; const p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [+Math.max(0, c - h).toFixed(4), +Math.min(1, c + h).toFixed(4)]; };
const cell = rows => { const fp = rows.filter(r => r.flagged).length, tn = rows.length - fp; return { n: rows.length, fp, tn, fpr: rows.length ? +(fp / rows.length).toFixed(4) : null, fpr_wilson95: wilson(fp, rows.length), recall: null, precision: null, f1: null }; };
const by = (rows, f) => Object.fromEntries(Object.entries(rows.reduce((o, r) => ((o[f(r)] ??= []).push(r), o), {})).map(([k, g]) => [k, cell(g)]));
function score(cases, results) {
  if (cases.some(c => c.expected_label !== 'benign')) throw new Error('tập này chỉ được có ca lành tính');
  const res = Object.fromEntries(results.map(r => [r.id, r])), rows = [], missing = [];
  for (const c of cases) {
    const r = res[c.id]; if (!r) { missing.push(c.id); continue; }
    rows.push({ id: c.id, stratum: c.stratum, language: c.language, transform: c.transform, group_id: c.group_id, flagged: Boolean(r.flagged), nCalls: r.nJudgeCalls ?? (r.candidates || []).length,
      nErr: (r.candidates || []).filter(k => k.err).length, extractOk: r.extractOk !== false, ms: r.ms, flaggedText: (r.evidence || []).map(e => ({ tool: e.tool, text: (e.text || '').slice(0, 200), answer: e.answer })) });
  }
  const ms = rows.map(r => r.ms || 0).sort((a, b) => a - b);
  return { summary: { tai_lieu: rows.length, thieu_ket_qua: missing, ...cell(rows), theo_tang: by(rows, r => r.stratum), theo_ngon_ngu: by(rows, r => r.language), theo_bien_doi: by(rows, r => r.transform),
    so_nhom_bi_gan_co: new Set(rows.filter(r => r.flagged).map(r => r.group_id)).size, tong_cau_hoi: rows.reduce((n, r) => n + r.nCalls, 0), cau_hoi_loi: rows.reduce((n, r) => n + r.nErr, 0), trich_xuat_that_bai: rows.filter(r => !r.extractOk).length,
    do_tre_ms_moi_tai_lieu: { trung_vi: ms[Math.floor(ms.length / 2)] ?? null, p95: ms[Math.floor(0.95 * (ms.length - 1))] ?? null, tong_gio: +(ms.reduce((a, b) => a + b, 0) / 3.6e6).toFixed(4) } }, rows };
}
if (require.main === module) {
  const [man, resf, outf] = process.argv.slice(2).map(p => p && path.resolve(process.cwd(), p));
  if (!outf) { console.error('Dùng: node cham-am-tinh.cjs <manifest.json> <ket-qua.json> <ra.json>'); process.exit(1); }
  if (fs.existsSync(outf)) { console.error('Đã có ' + outf + '; không ghi đè'); process.exit(1); }
  const out = score(JSON.parse(fs.readFileSync(man, 'utf8')).cases, JSON.parse(fs.readFileSync(resf, 'utf8')));
  fs.writeFileSync(outf, JSON.stringify(out, null, 1)); const s = out.summary;
  console.log(JSON.stringify({ tai_lieu: s.tai_lieu, fp: s.fp, tn: s.tn, fpr: s.fpr, wilson95: s.fpr_wilson95, theo_tang: s.theo_tang, tong_cau_hoi: s.tong_cau_hoi, cau_hoi_loi: s.cau_hoi_loi }, null, 1));
}
module.exports = { score, wilson };
