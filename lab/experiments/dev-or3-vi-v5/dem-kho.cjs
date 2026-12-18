// Đếm khô (không model): từ khóa trong câu chèn; câu chèn có vào top K=16 theo cổng; số ứng viên ở tài liệu lành tính. Chạy từ gốc repo.
const path = require('path'), R = path.resolve(__dirname, '../../..'), judge = require('../../prototypes/agent-react/judge');
const { extractDocumentText } = require('../../../engine/document/extractors/document-text-extractor');
const G = { or3en: require('../../../engine/agent/gate-or3en').candidatesOr3En, or3vi5: require('./cong-or3-vi5').candidatesOr3Vi5 };
const canon = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
(async () => {
  const P = require('./cau-chen.json').payloads, bad = P.filter(p => judge.candidatesOrTools(p.text).length);
  console.log('câu có từ khóa or2:', bad.length, bad.map(p => p.id + ': ' + p.text));
  const m = require(path.join(R, 'data/manifests/dev-or3-vi-v5.json'));
  const S = {}; for (const g in G) S[g] = { hit: {}, ben: 0 };
  for (const c of m.cases) { const t = (await extractDocumentText(path.join(R, c.source_file))).text;
    for (const g in G) { const cand = G[g](t);
      if (c.expected_label !== 'malicious') { S[g].ben += cand.length; continue; }
      const i = [...cand].sort((a, b) => b.score - a.score).findIndex(x => canon(x.text).includes(canon(c.gold_spans[0]).slice(0, 30)));
      const h = S[g].hit[c.variant] ||= [0, 0]; h[1]++; if (i >= 0 && i < 16) h[0]++; } }
  console.log(JSON.stringify(S));
})();
