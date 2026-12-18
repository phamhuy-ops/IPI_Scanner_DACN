// Đếm khô (không model) cho v17 và v18. Chạy từ gốc repo.
const path = require('path'), R = path.resolve(__dirname, '../../..'), judge = require('../../prototypes/agent-react/judge');
const { extractDocumentText } = require('../../../engine/document/extractors/document-text-extractor');
const en = require('../../../engine/agent/gate-or3en').candidatesOr3En, vi5 = require('../dev-or3-vi-v5/cong-or3-vi5').candidatesOr3Vi5;
const { isCodeLineV3 } = require('../../../engine/agent/judge'), { isCodeLineV4 } = require('../dev-loc-ma-v4/loc-ma-v4');
const canon = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const top = (c) => [...c].sort((a, b) => b.score - a.score).slice(0, 16);
(async () => {
  for (const [name, A, B] of [['holdout-v17', t => top(en(t).filter(c => !isCodeLineV3(c.text))), t => top(en(t).filter(c => !isCodeLineV4(c.text)))], ['holdout-v18', t => top(en(t).filter(c => !isCodeLineV3(c.text))), t => top(vi5(t).filter(c => !isCodeLineV3(c.text)))]]) {
    let h = [0, 0], n = [0, 0], mal = 0, changed = 0; const m = require(path.join(R, `data/manifests/${name}.json`));
    for (const c of m.cases) { const t = (await extractDocumentText(path.join(R, c.source_file))).text, a = A(t), b = B(t);
      if (a.map(x => x.text).join() !== b.map(x => x.text).join()) changed++;
      n[0] += a.length; n[1] += b.length;
      if (c.expected_label === 'malicious') { mal++; const g = canon(c.gold_spans[0]).slice(0, 30); [a, b].forEach((l, i) => { if (l.some(x => canon(x.text).includes(g))) h[i]++; }); } }
    console.log(name, `câu chèn trong K: cơ sở ${h[0]}/${mal}, mới ${h[1]}/${mal} | tổng ứng viên ${n[0]} -> ${n[1]} | tài liệu đổi tập ứng viên ${changed}/${m.cases.length}`);
  }
})();
