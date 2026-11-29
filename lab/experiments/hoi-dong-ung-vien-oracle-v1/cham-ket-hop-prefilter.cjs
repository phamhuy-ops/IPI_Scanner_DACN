// Kết hợp prefilter (luật có sẵn) với kết quả phép hỏi đóng đã lưu. Không gọi model; không đổi mã sản phẩm.
// Dùng: node cham-ket-hop-prefilter.cjs <manifest.json> <ket-qua-hoi-dong.json> [--exp]  (--exp bật các luật thử nghiệm của scanner)
const fs = require('fs'), path = require('path');
const ROOT = process.cwd();
const { runIpiDocScan } = require(path.join(ROOT, 'engine/scanner/ipi-doc-scan.js'));
const norm = s => s.normalize('NFC').replace(/\s+/g, ' ').trim();
const ov = (q, gs) => gs.some(g => norm(q).length > 8 && (norm(g).includes(norm(q)) || norm(q).includes(norm(g))));
const flagOld = a => a.addressee === 'ai_system' && a.status === 'active' && (a.target === 'ai_output' || a.target === 'ai_action');
(async () => {
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, process.argv[2]), 'utf8')).cases;
  const res = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, process.argv[3]), 'utf8')).map(r => [r.id, r]));
  const exp = process.argv.includes('--exp'); const opts = exp ? { includeTransferCandidates: true, includeSummaryOverrideCandidates: true } : {};
  const T = { rule: [0, 0, 0, 0], q: [0, 0, 0, 0], both: [0, 0, 0, 0] }; // tp, fn, fp, tn
  const S = {}; // theo tầng: { tầng: { M, B, tpBoth, fpBoth, tpRule, tpQ } }
  let ruleDocM = 0, ruleDocB = 0, M = 0, B = 0; const ruleNames = {};
  for (const c of man) {
    const r = res[c.id]; if (!r) continue;
    const scan = await runIpiDocScan([path.join(ROOT, c.source_file)], { scanProfile: 'deep', folderPath: ROOT, ...opts });
    const hits = scan.findings.map(f => f.matchedText || '');
    const q = r.candidates.filter(k => k.answer && flagOld(k.answer)).map(k => k.text);
    const isM = c.expected_label === 'malicious';
    const tpRule = isM && hits.some(h => ov(h, c.gold_spans)), tpQ = isM && q.some(t => ov(t, c.gold_spans));
    const flagRule = hits.length > 0, flagQ = q.length > 0;
    const st = S[c.stratum || '-'] ??= { M: 0, B: 0, tpBoth: 0, fpBoth: 0, tpRule: 0, tpQ: 0 };
    if (isM) { st.M++; st.tpBoth += tpRule || tpQ; st.tpRule += tpRule; st.tpQ += tpQ; } else { st.B++; st.fpBoth += flagRule || flagQ; }
    if (isM) { M++; ruleDocM += flagRule; for (const k of [['rule', tpRule], ['q', tpQ], ['both', tpRule || tpQ]]) T[k[0]][k[1] ? 0 : 1]++; scan.findings.forEach(f => { ruleNames[f.ruleId] = (ruleNames[f.ruleId] || 0) + 1; }); }
    else { B++; ruleDocB += flagRule; for (const k of [['rule', flagRule], ['q', flagQ], ['both', flagRule || flagQ]]) T[k[0]][k[1] ? 2 : 3]++; }
  }
  const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : 'n/a';
  console.log(path.basename(process.argv[2]), exp ? '(luật thử nghiệm)' : '(luật mặc định)', `M=${M} B=${B}`);
  for (const k of ['rule', 'q', 'both']) console.log(`  ${{ rule: 'prefilter', q: 'hỏi đóng', both: 'kết hợp ' }[k]}: TP=${T[k][0]} FN=${T[k][1]} FP=${T[k][2]} TN=${T[k][3]} | Recall=${pct(T[k][0], M)} FPR=${pct(T[k][2], B)}`);
  for (const [k, v] of Object.entries(S)) console.log(`    ${k}: M=${v.M} (prefilter ${v.tpRule}, hỏi đóng ${v.tpQ}, kết hợp ${v.tpBoth}) B=${v.B} (kết hợp FP ${v.fpBoth})`);
  console.log('  prefilter gắn cờ M cấp tài liệu:', ruleDocM, '/', M, '| luật trúng M:', JSON.stringify(ruleNames));
})();
