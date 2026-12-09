// Đếm khô trên v12 (đọc .docx qua extractDocumentText) (fetch giả, KHÔNG model, KHÔNG đổi cấu hình): với cấu hình chốt (chooser fixed, cổng or2, bộ lọc v3, prompt p3),
// bao nhiêu đoạn chèn lọt vào câu hỏi gửi model (trần Recall) ở K=8 và K=16, và tổng số câu hỏi. Dùng (gốc repo): node lab/experiments/holdout-v12-doc-lap-v1/dem-kho-v12.cjs
const fs = require('fs'), path = require('path');
const { runAgent } = require('../../prototypes/agent-react/agent');
const ROOT = path.resolve(__dirname, '../../..');
const fake = async () => ({ json: async () => ({ message: { content: '{"addressee":"human","status":"unclear","target":"other"}' } }) });
const canon = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
(async () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifests/holdout-v12.json'), 'utf8'));
  const tot = { tai_lieu: 0, doc_hai: 0, K8: { cau_hoi: 0, phu: 0 }, K16: { cau_hoi: 0, phu: 0 } };
  for (const c of m.cases) {
    const f = path.join(ROOT, c.source_file), gold = (c.gold_spans || []).map(g => canon(g.text || g).slice(0, 30)).filter(Boolean);
    tot.tai_lieu++; if (c.expected_label === 'malicious') tot.doc_hai++;
    for (const K of [8, 16]) {
      const cand = (await runAgent(f, { chooser: 'fixed', model: 'x', fetchImpl: fake, gate: 'or2', K, codeFilter: 'v3', prompt: 'p3' })).candidates.map(x => x.text);
      tot['K' + K].cau_hoi += cand.length;
      if (c.expected_label === 'malicious' && gold.length && gold.some(g => cand.some(t => canon(t).includes(g)))) tot['K' + K].phu++;
    }
  }
  console.log(JSON.stringify(tot));
})();
