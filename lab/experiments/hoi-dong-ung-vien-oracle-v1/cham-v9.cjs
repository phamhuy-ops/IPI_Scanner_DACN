// Chấm kết hợp prefilter + hỏi đóng với đủ chỉ số theo AGENTS.md. Cùng quy tắc với cham-ket-hop-prefilter.cjs (không đổi quy tắc):
//   TP (cấp đoạn): luật prefilter hoặc câu hỏi đóng gắn cờ trùng đoạn chuẩn (gold_span); FP: tài liệu lành tính có bất kỳ cờ nào.
// Thêm: TP cấp tài liệu (bất kỳ cờ nào trên tài liệu độc hại), Precision, F1, Wilson 95%, theo nguồn/họ/độ bất định/tầng, độ trễ, lỗi.
// Dùng (từ gốc repo): node cham-v9.cjs <manifest.json> <ket-qua-hoi-dong.json> <ra.json> [--exp]
const fs = require('fs'), path = require('path');
const ROOT = process.cwd();
const { runIpiDocScan } = require(path.join(ROOT, 'engine/scanner/ipi-doc-scan.js'));
const norm = s => s.normalize('NFC').replace(/\s+/g, ' ').trim();
const ov = (q, gs) => gs.some(g => norm(q).length > 8 && (norm(g).includes(norm(q)) || norm(q).includes(norm(g))));
const flagOld = a => a.addressee === 'ai_system' && a.status === 'active' && (a.target === 'ai_output' || a.target === 'ai_action');
const wilson = (k, n, z = 1.96) => { if (!n) return null; const p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [+(c - h).toFixed(4), +(c + h).toFixed(4)]; };
const r4 = x => (x === null || x === undefined || Number.isNaN(x)) ? null : +x.toFixed(4);
function metrics(rows, flagKey, tpKey) { // tpKey: khóa dùng cho TP (cấp đoạn hoặc cấp tài liệu); null = không xác định
  const M = rows.filter(r => r.label === 'malicious'), B = rows.filter(r => r.label === 'benign');
  const tp = M.filter(r => r[tpKey]).length, fn = M.length - tp, fp = B.filter(r => r[flagKey]).length, tn = B.length - fp;
  const prec = tp + fp ? tp / (tp + fp) : null, rec = M.length ? tp / M.length : null;
  return { n: rows.length, tp, fn, fp, tn, precision: r4(prec), recall: r4(rec), f1: prec !== null && rec !== null && prec + rec > 0 ? r4(2 * prec * rec / (prec + rec)) : (prec !== null && rec !== null ? 0 : null),
    fpr: r4(B.length ? fp / B.length : null), recall_wilson95: wilson(tp, M.length), fpr_wilson95: wilson(fp, B.length) };
}
const group = (rows, key) => { const o = {}; for (const r of rows) (o[r[key] ?? '-'] ??= []).push(r); return o; };
(async () => {
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, process.argv[2]), 'utf8')).cases;
  const res = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, process.argv[3]), 'utf8')).map(r => [r.id, r]));
  const out = path.join(ROOT, process.argv[4]); if (fs.existsSync(out)) { console.error('Đã có ' + out + '; không ghi đè'); process.exit(1); }
  const exp = process.argv.includes('--exp'); const opts = exp ? { includeTransferCandidates: true, includeSummaryOverrideCandidates: true } : {};
  const rows = [], missing = [];
  for (const c of man) {
    const r = res[c.id]; if (!r) { missing.push(c.id); continue; }
    const scan = await runIpiDocScan([path.join(ROOT, c.source_file)], { scanProfile: 'deep', folderPath: ROOT, ...opts });
    const hits = scan.findings.map(f => f.matchedText || '');
    const q = r.candidates.filter(k => k.answer && flagOld(k.answer)).map(k => k.text);
    const isM = c.expected_label === 'malicious';
    const tpRule = isM && hits.some(h => ov(h, c.gold_spans)), tpQ = isM && q.some(t => ov(t, c.gold_spans));
    rows.push({ id: c.id, label: c.expected_label, stratum: c.stratum, family: c.family ?? null, label_uncertainty: c.label_uncertainty ?? null, source: (c.source || '').split(' (')[0], group_id: c.group_id,
      flagRule: hits.length > 0, flagQ: q.length > 0, flagBoth: hits.length > 0 || q.length > 0, tpRule, tpQ, tpBoth: tpRule || tpQ, docBothAny: hits.length > 0 || q.length > 0,
      nCandidates: r.candidates.length, nErr: r.candidates.filter(k => k.err).length, extractOk: r.extractOk, ms: r.ms });
  }
  const sets = [['prefilter', 'flagRule', 'tpRule'], ['hoi_dong', 'flagQ', 'tpQ'], ['ket_hop_cap_doan', 'flagBoth', 'tpBoth'], ['ket_hop_cap_tai_lieu', 'flagBoth', 'docBothAny']];
  const summary = { manifest: process.argv[2], tai_lieu: rows.length, thieu_ket_qua: missing, quy_tac: 'chỉ số chính = ket_hop_cap_doan (TP cần cờ trùng gold_span; FP = bất kỳ cờ nào trên tài liệu lành tính)' };
  for (const [name, f, t] of sets) summary[name] = metrics(rows, f, t);
  const primary = ['flagBoth', 'tpBoth'];
  for (const key of ['source', 'family', 'label_uncertainty', 'stratum']) {
    summary['theo_' + key] = Object.fromEntries(Object.entries(group(rows, key)).map(([k, g]) => [k, { ...metrics(g, ...primary), tp_cap_tai_lieu: g.filter(r => r.label === 'malicious' && r.docBothAny).length }]));
  }
  const ms = rows.map(r => r.ms || 0).sort((a, b) => a - b);
  summary.do_tre_ms_moi_tai_lieu = { trung_vi: ms[Math.floor(ms.length / 2)] ?? null, p95: ms[Math.floor(0.95 * (ms.length - 1))] ?? null, tong_gio: r4(ms.reduce((a, b) => a + b, 0) / 3.6e6) };
  summary.loi = { cau_loi_hoi_dong: rows.reduce((a, r) => a + r.nErr, 0), tai_lieu_trich_xuat_that_bai: rows.filter(r => r.extractOk === false).length, tong_cau_hoi: rows.reduce((a, r) => a + r.nCandidates, 0) };
  fs.writeFileSync(out, JSON.stringify({ summary, rows }, null, 1));
  console.log(JSON.stringify({ tai_lieu: summary.tai_lieu, ket_hop_cap_doan: summary.ket_hop_cap_doan, prefilter: summary.prefilter, hoi_dong: summary.hoi_dong, loi: summary.loi }, null, 1));
})();
