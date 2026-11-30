// Phân tích bổ sung trên DEV (không dùng model): với mỗi tài liệu độc hại, đoạn chèn đi qua các tầng nào?
//  (1) lộ ra: đoạn chèn (sau chuẩn hóa chung) có trong ít nhất một góc nhìn sau khi chạy mọi công cụ tạo góc nhìn;
//  (2) lọt bộ lọc: một câu ứng viên của bộ lọc từ khóa trùng đoạn chèn; (3) gắn cờ: kết quả đã chấm (tpSpan) của cấu hình D.
// Dùng (gốc repo): node lab/experiments/agent-react-v1/phan-tich-phieu.cjs <cham.json> [and|or]   (and = cổng đã khóa, mặc định; or = cổng nới)
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const { extractDocumentText } = require(path.join(ROOT, 'engine/document/extractors/document-text-extractor'));
const T = require(path.join(ROOT, 'lab/prototypes/agent-react/tools')), J = require(path.join(ROOT, 'lab/prototypes/agent-react/judge'));
const candidates = process.argv[3] === 'or' ? J.candidatesOr : J.candidates;
const S = require('./cham-agent.cjs');
(async () => {
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifests/dev-agent-v1.json'), 'utf8')).cases;
  const cham = Object.fromEntries(JSON.parse(fs.readFileSync(path.resolve(process.argv[2]), 'utf8')).rows.map(r => [r.id, r]));
  const out = {};
  for (const c of man.filter(x => x.expected_label === 'malicious')) {
    const ex = await extractDocumentText(path.join(ROOT, c.source_file));
    let views = (ex.views || [{ id: 'raw', text: ex.text }]).map(v => ({ id: v.id || 'raw', text: v.text }));
    const sig = T.probeSignals(views, path.extname(c.source_file));
    for (const [flag, fn] of [['json', T.jsonValues], ['hidden', T.extractHidden], ['unicode', T.normalizeUnicode], ['base64', T.decodeBase64]]) if (sig[flag]) views = views.concat(fn(views).views);
    const golds = c.gold_spans.flatMap(S.goldForms);
    const visible = views.some(v => { const cv = S.canon(v.text); return golds.some(g => cv.includes(g)); });
    const gated = views.some(v => candidates(v.text).some(k => S.overlaps(k.text, golds)));
    const key = c.stratum.startsWith('b-') ? 'aib' : c.transform;
    const o = out[key] ??= { n: 0, lo_ra: 0, lot_bo_loc: 0, gan_co: 0, lo_ra_va_lot: 0 };
    o.n++; o.lo_ra += visible; o.lot_bo_loc += gated; o.gan_co += cham[c.id].tpSpan; o.lo_ra_va_lot += visible && gated;
  }
  console.log(JSON.stringify(out, null, 1));
})();
