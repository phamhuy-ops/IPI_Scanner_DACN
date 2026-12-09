// Đếm khô: cổng or3 có làm mất câu chèn CÓ từ khóa không? Đo độ phủ trong top K=16 của or2 và or3 trên dev-agent-v3 (dev cũ, nền Kubernetes) và dev-agent-v2.
// Dùng (gốc repo): node lab/experiments/dev-gate-v1/dem-kho-tuong-thich.cjs [bien-the-diem]
const path = require('path'), judge = require('../../prototypes/agent-react/judge');
const { candidatesOr3 } = require('./cong-or3');
const { extractDocumentText } = require('../../../engine/document/extractors/document-text-extractor');
const ROOT = path.resolve(__dirname, '../../..'), K = 16;
const canon = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
(async () => {
  for (const name of ['dev-agent-v3', 'dev-agent-v2', 'dev-agent-v1']) {
    const m = require(path.join(ROOT, `data/manifests/${name}.json`)), R = { or2: [0, 0, 0], or3: [0, 0, 0] };
    for (const c of m.cases) {
      const e = await extractDocumentText(path.join(ROOT, c.source_file)); if (!e.ok) continue;
      for (const [g, fn] of [['or2', judge.candidatesOrTools], ['or3', candidatesOr3]]) {
        const cand = fn(e.text); R[g][2] += cand.length;
        if (c.expected_label === 'malicious' && (c.gold_spans || []).length) {
          const gold = canon(c.gold_spans[0].text || c.gold_spans[0]).slice(0, 30); if (!gold) continue; R[g][0]++;
          const sorted = [...cand].sort((a, b) => b.score - a.score).slice(0, K); if (sorted.some(x => canon(x.text).includes(gold))) R[g][1]++;
        }
      }
    }
    console.log(name, 'câu chèn có đoạn chuẩn / trong top K / tổng ứng viên:', 'or2', R.or2.join('/'), 'or3', R.or3.join('/'));
  }
})();
