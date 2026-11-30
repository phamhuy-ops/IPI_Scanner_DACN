// Ước tính số câu hỏi đóng của từng cổng ứng viên trên một manifest, KHÔNG gọi model và KHÔNG đọc nhãn:
// với mỗi tài liệu, chạy các công cụ tạo góc nhìn rồi đếm câu ứng viên của cổng 'and' (đã khóa) và cổng 'or' (nới), cắt theo K.
// Dùng (gốc repo): node lab/experiments/agent-react-v1/uoc-tinh-cau-hoi.cjs <manifest.json> > <ra.json>
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const { extractDocumentText } = require(path.join(ROOT, 'engine/document/extractors/document-text-extractor'));
const T = require(path.join(ROOT, 'lab/prototypes/agent-react/tools')), J = require(path.join(ROOT, 'lab/prototypes/agent-react/judge'));
(async () => {
  const man = JSON.parse(fs.readFileSync(path.resolve(process.argv[2]), 'utf8')).cases;
  const Ks = [8, 16, 32], tot = { and: 0, or: 0 }, cap = { and: Object.fromEntries(Ks.map(k => [k, 0])), or: Object.fromEntries(Ks.map(k => [k, 0])) }, per = [];
  for (const c of man) {
    const ex = await extractDocumentText(path.join(ROOT, c.source_file));
    let views = (ex.views || [{ id: 'raw', text: ex.text }]).map(v => ({ id: v.id || 'raw', text: v.text }));
    const sig = T.probeSignals(views, path.extname(c.source_file));
    for (const [f, fn] of [['json', T.jsonValues], ['hidden', T.extractHidden], ['unicode', T.normalizeUnicode], ['base64', T.decodeBase64]]) if (sig[f]) views = views.concat(fn(views).views);
    const n = {};
    for (const [g, fn] of [['and', J.candidates], ['or', J.candidatesOr]]) { const set = new Set(); for (const v of views) for (const k of fn(v.text)) set.add(k.text); n[g] = set.size; tot[g] += set.size; for (const k of Ks) cap[g][k] += Math.min(k, set.size); }
    per.push(n);
  }
  const med = g => per.map(p => p[g]).sort((a, b) => a - b)[Math.floor(per.length / 2)];
  console.log(JSON.stringify({ tai_lieu: man.length, tong_ung_vien: tot, trung_vi_moi_tai_lieu: { and: med('and'), or: med('or') }, tong_cau_hoi_neu_cat_theo_K: cap }, null, 1));
})();
