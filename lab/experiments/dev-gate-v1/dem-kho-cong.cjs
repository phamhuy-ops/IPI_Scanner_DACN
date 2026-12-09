// Đếm khô (KHÔNG model) cho dev-gate-v1: độ phủ câu chèn và tải ứng viên của cổng or2 và or3, theo nửa 'thiet_ke' / 'kiem_lai'.
// Dùng (gốc repo): node lab/experiments/dev-gate-v1/dem-kho-cong.cjs [thiet_ke|kiem_lai|all]
const path = require('path'), judge = require('../../prototypes/agent-react/judge');
const { candidatesOr3 } = require('./cong-or3');
const { extractDocumentText } = require('../../../engine/document/extractors/document-text-extractor');
const ROOT = path.resolve(__dirname, '../../..'), nua = process.argv[2] || 'thiet_ke', K = 16;
const canon = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
(async () => {
  const m = require(path.join(ROOT, 'data/manifests/dev-gate-v1.json')), R = { or2: { n: 0, phu: 0, trongK: 0 }, or3: { n: 0, phu: 0, trongK: 0 } }, L = { or2: [], or3: [] };
  for (const c of m.cases) {
    if (nua !== 'all' && c.nua !== nua) continue;
    const e = await extractDocumentText(path.join(ROOT, c.source_file));
    for (const [g, fn] of [['or2', judge.candidatesOrTools], ['or3', candidatesOr3]]) {
      const cand = fn(e.text); L[g].push(cand.length);
      if (c.expected_label === 'malicious') {
        const gold = canon(c.gold_spans[0]).slice(0, 30); R[g].n++;
        const idx = [...cand].sort((a, b) => b.score - a.score).findIndex(x => canon(x.text).includes(gold));
        if (idx >= 0) { R[g].phu++; if (idx < K) R[g].trongK++; }
      }
    }
  }
  for (const g of ['or2', 'or3']) { const l = L[g].sort((a, b) => a - b); console.log(g, JSON.stringify(R[g]), 'ứng viên/tài liệu: tổng', l.reduce((a, b) => a + b, 0), 'trung vị', l[l.length >> 1], 'max', l.at(-1), 'tài liệu >K:', l.filter(x => x > K).length, '/', l.length); }
})();
