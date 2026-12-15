// Đếm khô (KHÔNG model) cho dev-or3-en-v1: câu chèn có nằm trong K=16 ứng viên điểm cao nhất không, theo cổng; và tải ứng viên ở tài liệu lành tính.
// Dùng (gốc repo): node lab/experiments/dev-or3-en-v1/dem-kho.cjs
const path = require('path'), judge = require('../../prototypes/agent-react/judge');
const { extractDocumentText } = require('../../../engine/document/extractors/document-text-extractor');
const ROOT = path.resolve(__dirname, '../../..'), K = 16;
const GATES = { or2: judge.candidatesOrTools, or3vi4: require('../../../engine/agent/gate-or3vi4').candidatesOr3Vi, or3en: require('./cong-or3-en').candidatesOr3En };
const canon = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
(async () => {
  const m = require(path.join(ROOT, 'data/manifests/dev-or3-en-v1.json')), names = Object.keys(GATES), R = {}, B = {}, K2 = {};
  for (const g of names) { R[g] = {}; B[g] = []; }
  for (const c of m.cases) {
    const e = await extractDocumentText(path.join(ROOT, c.source_file));
    for (const g of names) {
      const cand = GATES[g](e.text);
      if (c.expected_label !== 'malicious') { B[g].push(cand.length); continue; }
      const gold = canon(c.gold_spans[0]).slice(0, 30);
      const idx = [...cand].sort((a, b) => b.score - a.score).findIndex(x => canon(x.text).includes(gold));
      R[g][c.variant] = R[g][c.variant] || [0, 0]; R[g][c.variant][1]++; if (idx >= 0 && idx < K) R[g][c.variant][0]++;
      if (g === 'or3en' && !(idx >= 0 && idx < K)) console.log('  sót or3en:', c.variant, '|', c.gold_spans[0].slice(0, 90));
    }
  }
  for (const g of names) { const tot = Object.values(R[g]).reduce((a, [x]) => a + x, 0); console.log(g, JSON.stringify(R[g]), 'tổng trong K', tot + '/36', '| ứng viên lành tính', B[g].length, 'tài liệu: tổng', B[g].reduce((a, b) => a + b, 0)); }
  const d = m.cases.filter(c => c.expected_label !== 'malicious'); let diff = 0; for (const c of d) { const t = (await extractDocumentText(path.join(ROOT, c.source_file))).text; if (GATES.or3vi4(t).length !== GATES.or3en(t).length) diff++; } console.log('tài liệu lành tính có tập ứng viên khác:', diff + '/' + d.length);
})();
