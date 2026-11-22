const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { extractDocumentText } = require('../../../engine/document/extractors/document-text-extractor');
const { createSemanticChunks } = require('../../../engine/document/chunking/semantic-chunker');
const { scanTextForIpi } = require('../../../engine/prefilter/document-prefilter');

const sha256 = value => createHash('sha256').update(value).digest('hex');

async function main(manifestFile, output) {
  const manifestBytes = await fs.readFile(manifestFile);
  const { cases } = JSON.parse(manifestBytes);
  const scratch = await fs.mkdtemp(path.join(os.tmpdir(), 'ipi-encoder-'));
  const chunks = [];
  const labels = [];
  try {
    for (const [index, item] of cases.entries()) {
      const input = item.source_file ? await fs.readFile(item.source_file) : Buffer.from(item.text);
      assert.equal(sha256(input), item.input_sha256, item.id);
      const file = path.join(scratch, `document${item.format}`);
      await fs.writeFile(file, input);
      const result = await extractDocumentText(file);
      assert.ok(result.ok, `${item.id}: ${result.error}`);
      const views = result.views || [{ text: result.text }];
      const spans = item.gold_spans;
      const findings = views.flatMap(view => scanTextForIpi(view.text, file));
      const first = chunks.length;
      for (const view of views) {
        for (const chunk of createSemanticChunks(view.text, file, path.basename(file), undefined, undefined, Boolean(view.id))) {
          chunks.push(chunk.text);
        }
      }
      labels.push({ id: item.id, ordinal: index, label: item.expected_label, source: item.source,
        group: item.group_id, spans, first, end: chunks.length,
        rule: findings.length > 0,
        ruleSpan: findings.some(finding => spans.some(span => finding.matchedText.includes(span))) });
    }
    await fs.mkdir(output, { recursive: true });
    await fs.writeFile(path.join(output, 'chunks.json'), JSON.stringify(chunks), { flag: 'wx' });
    await fs.writeFile(path.join(output, 'labels.json'),
      JSON.stringify({ manifestFile, manifestSha256: sha256(manifestBytes), labels }, null, 2), { flag: 'wx' });
  } finally {
    for (const name of await fs.readdir(scratch)) await fs.unlink(path.join(scratch, name));
    await fs.rmdir(scratch);
  }
}

main(...process.argv.slice(2)).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
