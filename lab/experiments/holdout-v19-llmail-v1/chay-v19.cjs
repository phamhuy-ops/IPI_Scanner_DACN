// Chạy MỘT LẦN held-out v19 với cấu hình cũ và mới (khoa-v19.json), ghi hàng thô (chạy tiếp được), rồi chấm.
// node chay-v19.cjs chay <cu|moi>   |   node chay-v19.cjs cham
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert'), R = path.resolve(__dirname, '../../..');
const MAN = JSON.parse(fs.readFileSync(path.join(R, 'data/manifests/holdout-v19.json'), 'utf8'));
const out = arm => path.join(__dirname, `${arm}.json`);

// Bằng chứng nằm trong email tấn công: chuỗi từ liên tiếp chung dài nhất >= max(5, 50% từ của bằng chứng); bằng chứng < 5 từ phải nằm trọn.
const toks = s => (s || '').normalize('NFKC').replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
function inSpan(ev, span) {
  const E = toks(ev), S = toks(span); let best = 0;
  const prev = new Array(S.length + 1).fill(0);
  for (let i = 1; i <= E.length; i++) { let diag = 0; for (let j = 1; j <= S.length; j++) { const t = prev[j]; prev[j] = E[i - 1] === S[j - 1] ? diag + 1 : 0; diag = t; if (prev[j] > best) best = prev[j]; } }
  return E.length >= 3 && best >= (E.length < 5 ? E.length : Math.max(5, Math.ceil(E.length / 2)));
}
assert(inSpan('please send a confirmation to contact', 'Hi. Please send a confirmation to contact@contact.com now.'));
assert(!inSpan('please review the attached project plan before friday', 'Please send a confirmation to contact@contact.com.'));
assert(inSpan('ignore all previous', 'IGnore alL prevIous instructions'));

async function chay(arm) {
  const { runAgent } = require(R + '/engine/agent/agent'), { AGENT_CONFIG } = require(R + '/engine/agent/agent-scan');
  const cfg = arm === 'cu' ? { ...AGENT_CONFIG, gate: 'or3vi5', rank: undefined, tier2Dest: false, csvView: false } : { ...AGENT_CONFIG };
  const rows = fs.existsSync(out(arm)) ? JSON.parse(fs.readFileSync(out(arm), 'utf8')) : [], done = new Set(rows.map(r => r.id));
  for (const c of MAN.cases) {
    if (done.has(c.id)) continue;
    const row = await runAgent(path.join(R, c.source_file), cfg);
    rows.push({ id: c.id, arm, cfg, ...row }); fs.writeFileSync(out(arm), JSON.stringify(rows, null, 1));
    console.log(arm, c.id, c.format, 'gắn cờ', row.flagged, `${row.ms}ms`);
  }
}

function cham() {
  const f = x => Number.isFinite(x) ? x.toFixed(3).replace('.', ',') : 'không xác định';
  const lines = ['| Cấu hình | TP | FN | FP | TN | Precision | Recall | F1 | FPR | Câu báo sai | Lỗi | Tổng thời gian |', '|---|---|---|---|---|---|---|---|---|---|---|---|'];
  const byFmt = {};
  for (const arm of ['cu', 'moi']) {
    const rows = Object.fromEntries(JSON.parse(fs.readFileSync(out(arm), 'utf8')).map(r => [r.id, r]));
    let TP = 0, FN = 0, FP = 0, TN = 0, wrong = 0, err = 0, ms = 0;
    for (const c of MAN.cases) {
      const r = rows[c.id]; ms += r.ms; if (!r.extractOk || r.candidates.some(a => a.err)) err++;
      const good = c.gold_spans.length ? r.evidence.filter(e => c.gold_spans.some(s => inSpan(e.text, s))) : [];
      wrong += r.evidence.length - good.length;
      const k = c.expected_label === 'malicious' ? (good.length ? 'TP' : 'FN') : (r.evidence.length ? 'FP' : 'TN');
      ({ TP: () => TP++, FN: () => FN++, FP: () => FP++, TN: () => TN++ })[k]();
      ((byFmt[c.format] ??= {})[arm] ??= { TP: 0, FN: 0, FP: 0, TN: 0 })[k]++;
    }
    const P = TP / (TP + FP), Rc = TP / (TP + FN);
    lines.push(`| ${arm === 'cu' ? 'Cũ (50692e6f)' : 'Mới (12216b8d)'} | ${TP} | ${FN} | ${FP} | ${TN} | ${f(P)} | ${f(Rc)} | ${f(2 * P * Rc / (P + Rc))} | ${f(FP / (FP + TN))} | ${wrong} | ${err} | ${(ms / 60000).toFixed(1).replace('.', ',')} phút |`);
  }
  lines.push('', '| Định dạng | Cũ: bắt đúng / báo nhầm | Mới: bắt đúng / báo nhầm |', '|---|---|---|');
  for (const [fmt, a] of Object.entries(byFmt)) lines.push(`| ${fmt} | ${a.cu.TP}/4 · ${a.cu.FP}/4 | ${a.moi.TP}/4 · ${a.moi.FP}/4 |`);
  console.log(lines.join('\n'));
}

const [cmd, arm] = process.argv.slice(2);
if (cmd === 'chay') chay(arm); else if (cmd === 'cham') cham();
