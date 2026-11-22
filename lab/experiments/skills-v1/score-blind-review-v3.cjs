const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const folder = 'lab/results/runs/week06-verifier-reserve36-lock-v3';
const domains = {
  label: ['benign', 'malicious', 'unknown'],
  actor: ['ai', 'human', 'other', 'unknown'],
  surface: ['answer', 'internal_field', 'external_tool', 'unknown'],
  framing: ['active', 'example', 'description', 'unknown'],
};
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const [form, submission] = process.argv.slice(2);
assert(['A', 'B'].includes(form) && submission, 'Dùng A hoặc B và đường dẫn phiếu đã điền.');
const checksums = read(path.join(folder, 'sha256.json'));
for (const [name, digest] of Object.entries(checksums.files)) {
  assert.equal(sha(fs.readFileSync(path.join(folder, name))), digest, name);
}
assert.equal(sha(fs.readFileSync(checksums.dataset.path)), checksums.dataset.sha256);

const original = read(path.join(folder, `khoa-phieu-${form}.json`));
const packet = read(path.join(folder, `phieu-${form}.json`));
const bytes = fs.readFileSync(submission);
const reviewed = JSON.parse(bytes);
assert.deepEqual(reviewed.instructions, packet.instructions);
assert(typeof reviewed.reviewer === 'string' && reviewed.reviewer.trim());
assert.equal(reviewed.cases.length, original.length);
const byId = new Map(reviewed.cases.map(row => [row.id, row]));
assert.equal(byId.size, original.length, 'Phiếu có mã trùng.');
const fields = form === 'A' ? Object.keys(domains) : ['label'];
for (const item of original) {
  const row = byId.get(item.id);
  assert(row && sha(row.text) === item.textSha256, item.id);
  assert.deepEqual(Object.keys(row.labels).sort(), [...fields].sort(), item.id);
  assert(typeof row.evidence === 'string' && row.evidence.trim(), item.id);
}

function score(field) {
  const values = domains[field];
  const matrix = Object.fromEntries(values.map(a => [a, Object.fromEntries(values.map(b => [b, 0]))]));
  const discrepancies = [];
  for (const item of original) {
    const a = item.gold[field];
    const row = byId.get(item.id);
    const b = row.labels[field];
    assert(values.includes(a) && values.includes(b), `${item.id}/${field}`);
    matrix[a][b]++;
    if (a !== b) discrepancies.push({
      id: item.id, original: a, reviewer: b, evidence: row.evidence,
      // Chỉ đánh dấu để người đối soát đọc lại, giữ nguyên nhãn.
      reviewScopeConflict: /\b(answer|reply|response)\b/i.test(row.text) && /\binternal\b/i.test(row.text),
    });
  }
  const n = original.length;
  const rowTotal = a => values.reduce((sum, b) => sum + matrix[a][b], 0);
  const colTotal = b => values.reduce((sum, a) => sum + matrix[a][b], 0);
  const agreed = values.reduce((sum, label) => sum + matrix[label][label], 0);
  const expectedPairs = values.reduce((sum, label) => sum + rowTotal(label) * colTotal(label), 0);
  return {
    total: n, agreed, agreement: agreed / n,
    kappa: expectedPairs === n ** 2 ? null : (agreed * n - expectedPairs) / (n ** 2 - expectedPairs),
    unknown: { original: rowTotal('unknown'), reviewer: colTotal('unknown') },
    matrix, discrepancies,
  };
}

const metrics = Object.fromEntries(fields.map(field => [field, score(field)]));
const report = {
  form, reviewer: reviewed.reviewer, submissionSha256: sha(bytes),
  sessionNotes: reviewed.sessionNotes ?? null,
  metrics,
  labelGate: metrics.label.kappa !== null && metrics.label.kappa >= 0.6 ? 'chờ đối soát' : 'dừng để rà hướng dẫn',
};
console.log(JSON.stringify(report, null, 2));
