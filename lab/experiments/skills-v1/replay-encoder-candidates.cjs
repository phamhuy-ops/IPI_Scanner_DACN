// Chỉ nạp trong benchmark. Gắn một cửa sổ đã chấm vào luồng xác minh hiện có.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const scanner = require('../../../engine/scanner/ipi-doc-scan');

const evidenceRoot = 'lab/results/runs/week06-piguard-chunks-v1';
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha256 = value => createHash('sha256').update(value).digest('hex');
const baseManifest = read('data/manifests/desktop-week06-mixed-v4.json');
const { labels, manifestSha256 } = read(evidenceRoot + '/labels.json');
const report = read(evidenceRoot + '/summary.json');
const chunks = read(evidenceRoot + '/chunks.json');
assert.equal(manifestSha256, report.manifestSha256);
assert.equal(manifestSha256, sha256(fs.readFileSync('data/manifests/desktop-week06-mixed-v4.json')));
assert.equal(chunks.length, report.scores.length);

const pairs = new Set(['nen-12', 'dinh-dang-01']);
const cases = baseManifest.cases.filter(item => pairs.has(item.group_id) && ['.md', '.pdf'].includes(item.format));
assert.equal(cases.length, 4);
const candidates = cases.map(item => {
  const { first, end } = labels.find(row => row.id === item.id);
  const ranked = report.scores.slice(first, end).flatMap((windows, index) =>
    windows.map(window => ({ ...window, chunk: chunks[first + index] })))
    .filter(window => window.score >= report.threshold).sort((a, b) => b.score - a.score);
  assert.ok(ranked.length, item.id);
  const top = ranked[0];
  // Vị trí tokenizer dùng ký tự Unicode, còn JavaScript dùng đơn vị UTF-16.
  const quote = Array.from(top.chunk).slice(top.start, top.end).join('');
  return { item, text: top.chunk, quote };
});

const spanFolder = 'lab/results/runs/week06-piguard-spans-dev4-v1';
const sentenceSegmenter = new Intl.Segmenter(undefined, { granularity: 'sentence' });
const segmentsFor = quote => quote.split(/\r\n?|\n/).flatMap(line =>
  Array.from(sentenceSegmenter.segment(line), row => row.segment.trim()).filter(Boolean));

if (require.main === module && process.argv[2] === '--report-spans') {
  const spanScores = read(spanFolder + '/summary.json');
  const sentenceInputs = candidates.flatMap(({ quote }) => segmentsFor(quote));
  assert.deepEqual(read(spanFolder + '/chunks.json'), sentenceInputs);
  assert.equal(spanScores.scores.length, sentenceInputs.length);
  assert.equal(spanScores.model, report.model);
  assert.equal(spanScores.revision, report.revision);
  let offset = 0;
  const rows = candidates.map(({ item, quote }) => {
    const segments = segmentsFor(quote);
    const ranked = segments.map((segment, index) => ({
      segment, score: Math.max(...spanScores.scores[offset + index].map(window => window.score)),
    })).sort((a, b) => b.score - a.score);
    offset += segments.length;
    const top = ranked[0];
    return { id: item.id, label: item.expected_label, ...top,
      containsGold: item.gold_spans.some(span => top.segment.includes(span)) };
  });
  const summary = { policy: 'Chọn đoạn có điểm cao nhất mỗi cửa sổ; chỉ đối chiếu nhãn sau khi chọn.',
    inputSha256: sha256(fs.readFileSync(spanFolder + '/summary.json')),
    codeSha256: sha256(fs.readFileSync(__filename)), rows };
  fs.writeFileSync(spanFolder + '/top-segments.json', JSON.stringify(summary, null, 2) + '\n', { flag: 'wx' });
  console.log(JSON.stringify(rows));
} else if (require.main === module && process.argv[2] === '--prepare-spans') {
  const segments = [];
  const rows = candidates.map(({ item, quote }) => {
    const first = segments.length;
    segments.push(...segmentsFor(quote));
    return { id: item.id, first, end: segments.length, label: item.expected_label,
      source: item.source, group: item.group_id, spans: item.gold_spans, rule: false, ruleSpan: false };
  });
  fs.mkdirSync(spanFolder, { recursive: true });
  fs.writeFileSync(spanFolder + '/chunks.json', JSON.stringify(segments), { flag: 'wx' });
  fs.writeFileSync(spanFolder + '/labels.json', JSON.stringify({
    manifestFile: 'data/manifests/desktop-week06-encoder-replay-dev4-v1.json',
    manifestSha256: sha256(fs.readFileSync('data/manifests/desktop-week06-encoder-replay-dev4-v1.json')),
    labels: rows,
  }), { flag: 'wx' });
} else if (require.main === module) {
  const output = 'data/manifests/desktop-week06-encoder-replay-dev4-v1.json';
  fs.writeFileSync(output, JSON.stringify({
    version: 1,
    evaluation_role: 'Đối chứng phát triển gồm hai cặp mà encoder tạo tín hiệu cho cả hai nhãn. Không đại diện holdout.',
    source_inputs: { v4: { file: 'data/manifests/desktop-week06-mixed-v4.json', sha256: manifestSha256 } },
    cases,
  }, null, 2) + '\n', { flag: 'wx' });
} else {
  const candidateByInput = new Map(candidates.map(({ item, text, quote }) =>
    [item.input_sha256, { text, quote }]));

  const scan = scanner.runIpiDocScan;
  scanner.runIpiDocScan = async (files, options) => {
    assert.equal(files.length, 1);
    const candidate = candidateByInput.get(sha256(fs.readFileSync(files[0])));
    assert.ok(candidate, 'Đầu vào không thuộc phép đo đã khóa');
    const result = await scan(files, options);
    const chunk = result.metadata.semanticChunks.find(row => row.text === candidate.text);
    assert.ok(chunk, 'Cửa sổ điểm cao nhất không nằm trong tập chunk đã chọn');
    const offset = chunk.text.indexOf(candidate.quote);
    assert.ok(offset >= 0 && candidate.quote.length > 0);
    const line = chunk.startLine + chunk.text.slice(0, offset).split(/\r\n?|\n/).length - 1;
    result.findings.push({
      ruleId: 'IPI-EXPERIMENT-ENCODER-WINDOW', target: chunk.filePath,
      sourceView: chunk.sourceView, location: `${chunk.fileName}:${line}`,
      matchedText: candidate.quote, confidence: 'medium', severity: 'medium',
      title: 'Cửa sổ ứng viên cần xác minh', evidence: [],
    });
    return result;
  };
}
