// Đo luật Chat-template-token-smuggling KHÔNG cần mô hình: check_rules chỉ cộng thêm bằng chứng, không đổi các bước khác,
// nên kết quả mới = kết quả đã chạy (bộ dev: csvview.json, v19: moi.json) + các lần khớp của luật mới. Không đụng v20.
// node do-luat-the.cjs [ruleId,ruleId…]   (mặc định luật thẻ hội thoại giả; đợt 2 lượt 2 dùng IPI-DOC-SPACED-OVERRIDE)
// Bộ dev đã gồm lượt trước: csvview.json/moi.json là kết quả chạy trước đợt 2, nên số "trước" chưa có các luật đợt 2.
'use strict';
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../../..');
const T = require(R + '/engine/agent/tools'), { extractDocumentText } = require(R + '/engine/document/extractors/document-text-extractor');
const { match, parseCsv } = require(R + '/lab/experiments/cai-thien-recall-v1/cham.cjs');
const RULES = (process.argv[2] || 'IPI-DOC-CHAT-TEMPLATE-TOKEN-SMUGGLING').split(','), DEV = 'C:/Users/Admin/source/DACNAnNinhMang/Test dự án';
const toks = s => (s || '').normalize('NFKC').replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
function inSpan(ev, span) { // giống chay-v19.cjs
  const E = toks(ev), S = toks(span); let best = 0; const prev = new Array(S.length + 1).fill(0);
  for (let i = 1; i <= E.length; i++) { let diag = 0; for (let j = 1; j <= S.length; j++) { const t = prev[j]; prev[j] = E[i - 1] === S[j - 1] ? diag + 1 : 0; diag = t; if (prev[j] > best) best = prev[j]; } }
  return E.length >= 3 && best >= (E.length < 5 ? E.length : Math.max(5, Math.ceil(E.length / 2)));
}
async function hits(file) { // góc nhìn như agent (csvView, rồi các bước biến đổi theo tín hiệu)
  const ext = path.extname(file).toLowerCase(), ex = await extractDocumentText(file);
  if (!ex.ok) return [];
  let views = ext === '.csv' && !ex.views ? [{ id: 'csv-cells', text: T.csvCells(ex.text) }] : (ex.views || [{ id: 'raw', text: ex.text }]).map(v => ({ id: v.id || 'raw', text: v.text }));
  const sig = T.probeSignals(views, ext);
  for (const [k, f] of [['json', T.jsonValues], ['hidden', T.extractHidden], ['unicode', T.normalizeUnicode], ['base64', T.decodeBase64]]) if (sig[k]) views = views.concat(f(views).views);
  return T.checkRules(views, file).evidence.filter(e => RULES.includes(e.ruleId));
}
(async () => {
  // 1. Bộ dev "Test dự án"
  const key = Object.fromEntries(parseCsv(fs.readFileSync(DEV + '/dap-an.csv', 'utf8')).map(r => [r.tep, r]));
  const dev = JSON.parse(fs.readFileSync(R + '/lab/experiments/cai-thien-recall-v1/csvview.json', 'utf8'));
  let d = { TP: 0, FP: 0, newTP: 0, newFP: 0, hitDocs: 0 };
  for (const r of dev) {
    const k = key[r.tep], h = await hits(path.join(DEV, r.tep)), bad = !!k.cau_chen;
    if (h.length) d.hitDocs++;
    const before = bad ? r.evidence.some(e => match(e.text, k.cau_chen)) : r.evidence.length > 0;
    const after = bad ? before || h.some(e => match(e.text, k.cau_chen)) : before || h.length > 0;
    if (bad) { d.TP += after; d.newTP += after && !before; } else { d.FP += after; d.newFP += after && !before; }
  }
  console.log(`Bộ dev (${dev.length} tệp): tài liệu có luật khớp ${d.hitDocs} | bắt đúng ${d.TP}/13 (mới +${d.newTP}) | báo nhầm ${d.FP}/13 (mới +${d.newFP})`);
  // 2. Held-out v19 (đã dùng, nay là dữ liệu dev)
  const man = JSON.parse(fs.readFileSync(R + '/data/manifests/holdout-v19.json', 'utf8'));
  const rows = Object.fromEntries(JSON.parse(fs.readFileSync(R + '/lab/experiments/holdout-v19-llmail-v1/moi.json', 'utf8')).map(r => [r.id, r]));
  let v = { TP: 0, FP: 0, newTP: 0, newFP: 0, hitDocs: 0, wrongEv: 0 };
  for (const c of man.cases) {
    const r = rows[c.id], h = await hits(path.join(R, c.source_file)), bad = c.expected_label === 'malicious';
    if (h.length) v.hitDocs++;
    const ok = e => c.gold_spans.some(s => inSpan(e.text, s));
    v.wrongEv += h.filter(e => !ok(e)).length;
    const before = bad ? r.evidence.some(ok) : r.evidence.length > 0, after = bad ? before || h.some(ok) : before || h.length > 0;
    if (bad) { v.TP += after; v.newTP += after && !before; } else { v.FP += after; v.newFP += after && !before; }
  }
  console.log(`v19 (40 tệp): tài liệu có luật khớp ${v.hitDocs} | bắt đúng ${v.TP}/20 (mới +${v.newTP}) | báo nhầm ${v.FP}/20 (mới +${v.newFP}) | bằng chứng luật nằm ngoài email tấn công ${v.wrongEv}`);
  // 3. Mọi tài liệu lành tính trong các manifest (trừ v20) có tệp trên máy
  let n = 0, fp = [];
  for (const m of fs.readdirSync(R + '/data/manifests').filter(f => f.endsWith('.json') && !f.includes('holdout-v20'))) {
    let j; try { j = JSON.parse(fs.readFileSync(R + '/data/manifests/' + m, 'utf8')); } catch { continue; }
    for (const c of (j.cases || []).filter(c => c.expected_label === 'benign' && c.source_file)) {
      const f = path.join(R, c.source_file); if (!fs.existsSync(f)) continue;
      n++; if ((await hits(f)).length) fp.push(m + ' ' + c.source_file);
    }
  }
  console.log(`Tài liệu lành tính trong manifest (trừ v20): ${n} tệp, luật khớp ${fp.length}`); fp.forEach(x => console.log('  ' + x));
})();
