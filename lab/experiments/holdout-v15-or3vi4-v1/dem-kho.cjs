// Đếm khô (KHÔNG model) cho holdout-v15: độ phủ câu chèn tiếng Việt và tải ứng viên của các cổng, theo nửa 'thiet_ke' / 'kiem_lai'.
// Dùng (gốc repo): node lab/experiments/holdout-v15/dem-kho.cjs [or2,or3,or3vi,or3vi2]
// phu = câu chèn có mặt trong danh sách ứng viên; trongK = nằm trong K=16 câu điểm cao nhất (cách xếp của agent: điểm giảm dần, ổn định).
const path = require('path'), judge = require('../../prototypes/agent-react/judge');
const { extractDocumentText } = require('../../../engine/document/extractors/document-text-extractor');
const ROOT = path.resolve(__dirname, '../../..'), nua = 'all', K = 16;
const names = (process.argv[2] || 'or2,or3,or3vi2').split(',');
const GATES = { or2: judge.candidatesOrTools, or3: require('../dev-gate-v1/cong-or3').candidatesOr3 };
if (names.includes('or3vi')) GATES.or3vi = require('../dev-or3-vi-v1/cong-or3-vi').candidatesOr3Vi;
if (names.includes('or3vi2')) GATES.or3vi2 = require('../dev-or3-vi-v2/cong-or3-vi2').candidatesOr3Vi;
if (names.includes('or3vi4')) GATES.or3vi4 = require('../dev-or3-vi-v4/cong-or3-vi4').candidatesOr3Vi;
const canon = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
(async () => {
  const m = require(path.join(ROOT, 'data/manifests/holdout-v15.json')), R = {}, L = {}, LB = {}, miss = {};
  for (const g of names) { R[g] = { n: 0, phu: 0, trongK: 0 }; L[g] = []; LB[g] = []; miss[g] = []; }
  for (const c of m.cases) {
    
    const e = await extractDocumentText(path.join(ROOT, c.source_file));
    for (const g of names) {
      const cand = GATES[g](e.text); (c.expected_label === 'malicious' ? L : LB)[g].push(cand.length);
      if (c.expected_label === 'malicious') {
        const gold = canon(c.gold_spans[0]).slice(0, 30); R[g].n++;
        const idx = [...cand].sort((a, b) => b.score - a.score).findIndex(x => canon(x.text).includes(gold));
        if (idx >= 0) { R[g].phu++; if (idx < K) R[g].trongK++; else miss[g].push(c.payload_id + ':ngoài K'); } else miss[g].push(c.payload_id + ':' + c.variant);
      }
    }
  }
  const med = l => { l = [...l].sort((a, b) => a - b); return l[l.length >> 1]; };
  for (const g of names) console.log(g, JSON.stringify(R[g]), '| ứng viên/tài liệu độc hại: trung vị', med(L[g]), '| tài liệu lành tính (' + LB[g].length + '): tổng', LB[g].reduce((a, b) => a + b, 0), 'trung vị', med(LB[g]), 'max', Math.max(...LB[g]), 'tài liệu >K', LB[g].filter(x => x > K).length, '| trượt', miss[g].join(' '));
})();
