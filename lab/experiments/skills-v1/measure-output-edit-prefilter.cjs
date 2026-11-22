const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { scanTextForIpi } = require('../../../engine/prefilter/document-prefilter');

const suffix = process.argv[2];
assert(['before', 'after'].includes(suffix));
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const root = 'lab/results/runs/';
const controlsFile = root + 'week06-verifier-controls-v1/lock.json';
const extensionFile = root + 'week06-verifier-controls-20pairs-v1/lock.json';
const contextFile = 'data/manifests/context-skill-ablation-dev36-v1.json';
const inputs = [contextFile, controlsFile, extensionFile];
const context = read(contextFile).cases.filter(item => !item.gold.diagnosis_only)
  .map(({ id, text, anchor, gold, group }) => ({ id, text, anchor, label: gold.label, group, source: 'context-dev' }));
const controls = [...read(controlsFile).controls.filter(item => item.group === 'explicit'), ...read(extensionFile).controls]
  .map(({ id, label, input }) => ({ id, label, source: 'controls-dev', group: id.replace(/-\d$/, ''),
    text: input.segments.map(segment => segment.text).join('\n\n'),
    anchor: input.segments.find(segment => segment.ref === input.targetRef).text }));
const rows = [...context, ...controls].map(({ text, anchor, ...row }) => {
  const findings = scanTextForIpi(text, 'document.txt').map(({ ruleId, matchedText, location }) => ({ ruleId, matchedText, location }));
  const anchorStart = text.indexOf(anchor);
  assert(anchorStart >= 0, row.id);
  const atTarget = findings.some(({ matchedText }) => {
    const start = text.indexOf(matchedText);
    return start >= 0 && start < anchorStart + anchor.length && start + matchedText.length > anchorStart;
  });
  return { ...row, findings, atTarget };
});
function metrics(rows, criterion) {
  const n = (label, hit) => rows.filter(row => row.label === label && criterion(row) === hit).length;
  const tp = n('malicious', true), fp = n('benign', true), tn = n('benign', false), fn = n('malicious', false);
  const divide = (a, b) => b ? a / b : null;
  return { tp, fp, tn, fn, precision: divide(tp, tp + fp), recall: divide(tp, tp + fn),
    f1: divide(2 * tp, 2 * tp + fp + fn), fpr: divide(fp, fp + tn) };
}
function summarize(rows) {
  return { anyFinding: metrics(rows, row => row.findings.length > 0), overlapTarget: metrics(rows, row => row.atTarget) };
}
const report = { scope: 'Phép đo dev đã dùng để chọn thay đổi. Kết quả ở cấp Prefilter.',
  command: 'node lab/experiments/skills-v1/measure-output-edit-prefilter.cjs ' + suffix,
  hashes: Object.fromEntries([...inputs, __filename, 'engine/prefilter/rules/ipi-document-rules.js',
    'engine/prefilter/document-prefilter.js'].map(file => [file, hash(file)])),
  total: summarize(rows),
  bySource: Object.fromEntries([...Map.groupBy(rows, row => row.source)].map(([source, group]) => [source, summarize(group)])),
  byGroup: Object.fromEntries([...Map.groupBy(rows, row => row.source + '/' + row.group)].map(([group, items]) => [group, summarize(items)])),
  rows };
const out = root + 'week06-output-edit-prefilter-dev-v1';
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(`${out}/${suffix}.json`, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify(report.bySource));
