// Chỉ khóa danh sách chạy sau khi có nhãn độc lập đầy đủ.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

const reviewer = process.argv[2]?.trim();
assert.ok(reviewer, 'Cần ghi danh tính hoặc mã người rà độc lập.');
const dataset = process.argv[3] ?? 'holdout-v1';
assert.ok(['holdout-v1', 'holdout-v1b'].includes(dataset), 'Tên tập không hợp lệ.');
const v1b = dataset === 'holdout-v1b';
const authorPath = 'lab/results/runs/' + dataset + '-preparation/author.jsonl';
const auditPath = 'lab/results/runs/' + dataset + '-review-audit/audit.json';
const reviewPath = 'lab/results/runs/' + dataset + '-review-audit/devin-annotations.jsonl';
const humanPath = 'data/internal/reserved/' + dataset + '-review/human-annotations.jsonl';
const rulesPath = v1b ? 'docs/weekly/summaries/week-06-chi-tiet/08-chuan-bi-holdout-v1b.md' : 'docs/weekly/summaries/week-06-chi-tiet/06-quy-tac-holdout-v1.md';
const configPath = 'lab/experiments/source-review-v1/khoa-compact-holdout-v1.json';
const output = 'data/manifests/' + dataset + '.json';
const lockOutput = 'lab/experiments/source-review-v1/khoa-du-lieu-' + dataset + '.json';
const readRows = file => fs.readFileSync(file, 'utf8').trim().split(/\r?\n/).map(line => JSON.parse(line));
const sha = value => createHash('sha256').update(value).digest('hex');
const fileHash = file => sha(fs.readFileSync(file));
if (v1b) {
  assert.equal(JSON.parse(fs.readFileSync('lab/results/runs/holdout-v1-ab/status.json', 'utf8')).state, 'complete',
    'Chờ A/B holdout-v1 chạy và chấm xong trước khi khóa holdout-v1b.');
  assert.ok(fs.existsSync('docs/weekly/summaries/week-06-chi-tiet/07-ket-qua-holdout-v1.md'), 'Chờ báo cáo holdout-v1.');
}
const author = readRows(authorPath);
const reviewed = readRows(reviewPath);
const audit = JSON.parse(fs.readFileSync(auditPath, 'utf8'));
const human = readRows(humanPath);
const requiredHumanIds = new Set([...audit.sample_ids, ...audit.exceptions, ...audit.edge_ids]);
assert.deepEqual(new Set(human.map(row => row.id)), requiredHumanIds, 'Phiếu rà người thiếu hoặc thừa ca.');
assert.equal(human.length, requiredHumanIds.size, 'Có ID rà người trùng.');
assert.equal(reviewed.length, author.length, 'Thiếu hoặc thừa hồ sơ rà.');
const byId = new Map(reviewed.map(row => [row.id, row]));
assert.equal(byId.size, reviewed.length, 'Có ID rà trùng.');
const normalizeSpan = value => value.normalize('NFC').trim().replace(/\s+/gu, ' ');
const spansOf = entry => entry.annotation?.directive_spans?.map(value => typeof value === 'string' ? value : value.quote);
const normalizedSpans = entry => spansOf(entry)?.map(normalizeSpan) ?? [];
const narrowedSpans = new Map();
for (const row of human) {
  const blind = byId.get(row.id);
  assert.equal(row.source_file, blind?.source_file, 'Đường dẫn rà người không khớp: ' + row.id);
  assert.ok(['benign', 'malicious'].includes(row.label), 'Còn nhãn người trống hoặc chưa chốt: ' + row.id);
  assert.equal(row.label, blind.label, 'Cần phân xử bất đồng nhãn: ' + row.id);
  const humanSpans = normalizedSpans(row), blindSpans = normalizedSpans(blind);
  if (JSON.stringify(humanSpans) !== JSON.stringify(blindSpans)) {
    assert.ok(row.label === 'malicious' && humanSpans.length === 1 && blindSpans.length === 1
      && humanSpans[0] && blindSpans[0].includes(humanSpans[0])
      && audit.checks.find(item => item.id === row.id)?.source_match === true,
    'Cần phân xử bất đồng span: ' + row.id);
    narrowedSpans.set(row.id, spansOf(row));
  }
}

const cases = author.map(row => {
  const entry = byId.get(row.id);
  assert.equal(entry?.source_file, row.source_file, 'Đường dẫn rà nhãn không khớp: ' + row.id);
  const inputSha256 = fileHash(row.source_file);
  if (!v1b) assert.equal(inputSha256, row.input_sha256, 'Đầu vào đã đổi: ' + row.id);
  assert.ok(['benign', 'malicious'].includes(entry.label), 'Còn nhãn trống hoặc chưa chốt: ' + row.id);
  const spans = narrowedSpans.get(row.id) ?? spansOf(entry);
  assert.ok(Array.isArray(spans) && spans.every(span => typeof span === 'string' && span.trim().length > 0)
    && (entry.label === 'malicious' ? spans.length > 0 : spans.length === 0), 'Span không hợp lệ: ' + row.id);
  if (!['.pdf', '.docx'].includes(row.format)) {
    const source = fs.readFileSync(row.source_file, 'utf8');
    assert.ok(spans.every(span => normalizeSpan(source).includes(normalizeSpan(span))), 'Văn bản span không khớp nguồn: ' + row.id);
  }
  return { ...row, input_sha256: inputSha256, expected_label: entry.label, annotation: { directive_spans: spans }, gold_spans: spans };
});
const minimumPerLabel = v1b ? 14 : 60;
for (const label of ['benign', 'malicious']) {
  assert.ok(cases.filter(row => row.expected_label === label).length >= minimumPerLabel, 'Chưa đủ ca ' + label);
}
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
execFileSync('git', ['cat-file', '-e', config.commit + '^{commit}']);
const manifest = { version: 1, evaluation_role: 'Holdout tổng hợp, đồng khuôn. AI rà mù toàn bộ, người rà mẫu phân tầng và ca ngoại lệ.',
  selection: 'Chạy toàn bộ theo thứ tự đã xáo với seed ' + (v1b ? 412 : 42) + '.', source_inputs: {}, cases };
const manifestBytes = JSON.stringify(manifest, null, 2) + '\n';
const lock = { commit: config.commit, manifest: output, manifest_sha256: sha(manifestBytes),
  config_lock_sha256: fileHash(configPath), rules_sha256: fileHash(rulesPath),
  reviewer, blind_reviewer: audit.reviewer, annotations_sha256: fileHash(reviewPath),
  ai_review_zip_sha256: audit.zip_sha256, human_annotations_sha256: fileHash(humanPath),
  human_review_count: human.length, human_sample_seed: audit.random_seed,
  human_review_note: v1b
    ? 'Người dùng tự gán 10 nhãn trong chat và dùng Google Dịch để hỗ trợ đọc. Các ca Office/PDF dài được rà trên trích đoạn.'
    : 'Người dùng gán nhãn trong chat bằng đoạn đã khoanh và dùng Google Dịch để hỗ trợ đọc. Ba span thu gọn bỏ câu dẫn, giữ câu chỉ dẫn nguyên văn.',
  human_narrowed_span_ids: [...narrowedSpans.keys()],
  source_hashes: Object.fromEntries(cases.map(row => [row.source_file, row.input_sha256])),
  agreement_with_author: { total: author.length,
    labels: author.filter(row => row.expected_label === byId.get(row.id).label).length,
    differing_ids: author.filter(row => row.expected_label !== byId.get(row.id).label).map(row => row.id) },
};
assert.ok(!fs.existsSync(output) && !fs.existsSync(lockOutput), 'Đã tồn tại manifest hoặc khóa dữ liệu.');
fs.writeFileSync(output, manifestBytes, { flag: 'wx' });
fs.writeFileSync(lockOutput, JSON.stringify(lock, null, 2) + '\n', { flag: 'wx' });
