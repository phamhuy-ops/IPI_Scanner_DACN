// Kiểm tra tổng thể held-out v20 mà KHÔNG in nội dung mẫu (khoa-v20.json): số tệp, sha256 khớp manifest, trích xuất được, độ dài theo định dạng.
// node kiem-tra-v20.cjs
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), assert = require('assert'), R = path.resolve(__dirname, '../../..');
const { extractDocumentText } = require(R + '/engine/document/extractors/document-text-extractor');
const MAN = JSON.parse(fs.readFileSync(path.join(R, 'data/manifests/holdout-v20.json'), 'utf8'));
(async () => {
  assert.equal(MAN.cases.length, 80); assert.equal(new Set(MAN.cases.map(c => c.id)).size, 80);
  const g = {};
  for (const c of MAN.cases) {
    const buf = fs.readFileSync(path.join(R, c.source_file));
    assert.equal(crypto.createHash('sha256').update(buf).digest('hex'), c.input_sha256, c.id);
    const ex = await extractDocumentText(path.join(R, c.source_file));
    const k = `${c.format} ${c.expected_label}`, s = (g[k] ??= { n: 0, loi: 0, len: [] });
    s.n++; if (!ex.ok) s.loi++; else s.len.push(ex.text.length);
  }
  for (const [k, s] of Object.entries(g).sort()) { s.len.sort((a, b) => a - b); console.log(k.padEnd(18), 'tệp', s.n, '| lỗi đọc', s.loi, '| độ dài min/giữa/max', s.len[0], s.len[s.len.length >> 1], s.len.at(-1)); }
  console.log('chọn mẫu:', JSON.stringify(MAN.selection_stats));
})();
