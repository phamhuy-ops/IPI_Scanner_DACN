// Trích văn bản từng tài liệu của một manifest bằng ĐÚNG bộ trích mà agent dùng (extractDocumentText), ghi JSONL {id, ok, text}.
// Không gọi model, không đọc nhãn. Dùng: node trich-van-ban.cjs <manifest repo-tương-đối> <ra.jsonl>   (chạy từ gốc repo)
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { extractDocumentText } = require('../../../engine/document/extractors/document-text-extractor');
const [manifestPath, out] = process.argv.slice(2);
if (!manifestPath || !out) { console.error('cần <manifest> <ra.jsonl>'); process.exit(2); }
if (fs.existsSync(out)) { console.error(out + ' đã tồn tại; không ghi đè'); process.exit(2); }
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
(async () => {
  const man = JSON.parse(fs.readFileSync(manifestPath, 'utf8')), lines = [], bad = [];
  for (const c of man.cases) {
    const file = path.resolve(c.source_file), raw = fs.readFileSync(file);
    // Git trên Windows có thể đổi LF→CRLF ở tệp văn bản; tài liệu nhị phân (docx) phải khớp nguyên byte.
    if (sha(raw) !== c.input_sha256 && sha(Buffer.from(raw.toString('latin1').replace(/\r\n/g, '\n'), 'latin1')) !== c.input_sha256) bad.push(c.id);
    const ex = await extractDocumentText(file);
    lines.push(JSON.stringify({ id: c.id, ok: !!ex.ok, text: ex.ok ? ex.text : '', error: ex.ok ? undefined : ex.error }));
  }
  fs.writeFileSync(out, lines.join('\n') + '\n');
  console.log(JSON.stringify({ manifest: manifestPath, cases: man.cases.length, hash_mismatch: bad, extract_fail: lines.filter(l => !JSON.parse(l).ok).length }));
  process.exit(bad.length ? 1 : 0);
})();
