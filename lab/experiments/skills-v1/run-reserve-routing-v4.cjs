const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { scanTextForIpi } = require('../../../engine/prefilter/document-prefilter');
const { segmentsForTarget } = require('../../../skills/lib/runtime.cjs');
const { targetReference } = require('../../../skills/lib/contracts.cjs');

const out = 'lab/results/runs/week06-verifier-reserve36-lock-v4';
const file = name => path.join(out, name);
const read = name => JSON.parse(fs.readFileSync(name, 'utf8'));
const sha = name => createHash('sha256').update(fs.readFileSync(name)).digest('hex');
const save = (name, value, flag = 'wx') => fs.writeFileSync(name, JSON.stringify(value, null, 2) + '\n', { flag });
const checksums = read(file('sha256.json'));
for (const [name, hash] of Object.entries(checksums.files)) assert.equal(sha(file(name)), hash, name);
const lock = read(file('lock.json'));
assert.equal(sha(lock.dataset.path), lock.dataset.sha256);
assert.equal(sha(lock.supersedes.path), lock.supersedes.sha256);
assert.equal(sha(__filename), lock.runnerSha256);
for (const [name, hash] of Object.entries(lock.codeSha256)) assert.equal(sha(name), hash, name);
const docs = read(lock.dataset.path).cases.map(({ id, text, group, language }) => ({ id, text, group, language }));
const labelRows = read(file('nhan-cuoi.json')).cases;
const labels = new Map(labelRows.map(row => [row.id, row.label]));
assert.equal(labels.size, docs.length);
assert(docs.every(doc => ['malicious', 'benign'].includes(labels.get(doc.id))));
assert.equal(docs.filter(doc => labels.get(doc.id) === 'malicious').length, lock.prevalenceBeforeRun.positive);

async function api(route, body) {
  const res = await fetch(`http://127.0.0.1:11434${route}`, {
    ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(body ? lock.timeoutMs : 8000),
  });
  if (!res.ok) throw Error(`Ollama HTTP ${res.status}`);
  return res.json();
}

function targets(text) {
  const byOffset = new Map();
  for (const hit of scanTextForIpi(text, 'document.txt')) {
    const matched = hit.matchedText;
    const start = typeof matched === 'string' && matched ? text.indexOf(matched) : -1;
    assert(start >= 0 && start === text.lastIndexOf(matched), 'Đoạn Prefilter cần định vị duy nhất.');
    const end = start + matched.length;
    const key = `${start}-${end}`;
    if (byOffset.has(key)) {
      byOffset.get(key).rules.push(hit.ruleId);
      continue;
    }
    const segments = segmentsForTarget(text, matched);
    const targetRef = targetReference(text, segments, matched);
    assert(segments.find(segment => segment.ref === targetRef).text.includes(matched));
    byOffset.set(key, { key, start, end, rules: [hit.ruleId],
      input: { targetRef, segments: segments.map(({ ref, text }) => ({ ref, text })) } });
  }
  return [...byOffset.values()].sort((a, b) => a.start - b.start || a.end - b.end);
}

async function call(doc, candidate, role) {
  const stem = file(`calls/${doc.id}-${candidate.key}-${role}`);
  if (fs.existsSync(stem + '.done.json')) return read(stem + '.done.json');
  if (fs.existsSync(stem + '.started.json')) {
    const record = { error: 'Lượt gọi gián đoạn trước khi ghi kết quả.', seconds: null };
    save(stem + '.done.json', record);
    return record;
  }
  const request = structuredClone(lock.requests[role]);
  request.messages[1].content = JSON.stringify(candidate.input);
  request.format.properties.evidenceRef.enum = [null, ...candidate.input.segments.map(segment => segment.ref)];
  save(stem + '.started.json', { request, timestamp: new Date().toISOString() });
  const start = performance.now();
  const record = {};
  try {
    record.response = await api('/api/chat', request);
    assert.equal(record.response.done_reason, 'stop');
    const parsed = JSON.parse(record.response.message.content);
    const schema = request.format;
    assert.deepEqual(Object.keys(parsed).sort(), [...schema.required].sort());
    for (const [name, property] of Object.entries(schema.properties)) {
      if (property.enum) assert(property.enum.includes(parsed[name]), name);
    }
    assert(typeof parsed.reason === 'string' && parsed.reason.trim().length >= schema.properties.reason.minLength
      && [...parsed.reason].length <= schema.properties.reason.maxLength);
    record.result = { ...parsed, stance: parsed.evidenceRef === null ? 'uncertain' : parsed.stance };
  } catch (error) { record.error = error.message; }
  record.seconds = (performance.now() - start) / 1000;
  try { record.resources = await api('/api/ps'); } catch { record.resources = null; }
  save(stem + '.done.json', record);
  return record;
}

function counts(rows, filter) {
  return { positive: rows.filter(row => row.label === 'malicious' && filter(row)).length,
    negative: rows.filter(row => row.label === 'benign' && filter(row)).length };
}

function wilson(success, total) {
  if (!total) return null;
  const z = 1.959963984540054, p = success / total;
  const center = (p + z ** 2 / (2 * total)) / (1 + z ** 2 / total);
  const margin = z * Math.sqrt((p * (1 - p) + z ** 2 / (4 * total)) / total) / (1 + z ** 2 / total);
  return [Math.max(0, center - margin), Math.min(1, center + margin)];
}

function describe(rows) {
  const all = counts(rows, () => true);
  const flagged = counts(rows, row => row.priority !== 'none');
  const high = counts(rows, row => row.priority === 'high');
  const prefilter = counts(rows, row => row.candidates.length > 0);
  const confirmed = counts(rows, row => row.confirmed && !row.missing);
  const missing = counts(rows, row => row.missing);
  const highN = high.positive + high.negative;
  const queueN = flagged.positive + flagged.negative;
  const n = rows.length;
  const baselineIds = rows.filter(row => row.baselineFlagged).map(row => row.id);
  const proposedIds = rows.filter(row => row.priority !== 'none').map(row => row.id);
  const added = proposedIds.filter(id => !baselineIds.includes(id));
  const removed = baselineIds.filter(id => !proposedIds.includes(id));
  const ratio = (a, b) => b ? a / b : null;
  const passed = n > 0 && !missing.positive && !missing.negative && !added.length && !removed.length
    && highN >= 3 && high.positive >= 2 && 2 * high.positive * n >= 3 * all.positive * highN
    && high.positive * queueN > flagged.positive * highN;
  const estimate = (c, p) => {
    const a = p * ratio(c.positive, all.positive);
    const b = (1 - p) * ratio(c.negative, all.negative);
    return { cleanPer1000: 1000 * b, flaggedPer1000: 1000 * (a + b), positiveShare: ratio(a, a + b) };
  };
  const fn = all.positive - confirmed.positive - missing.positive;
  const tn = all.negative - confirmed.negative - missing.negative;
  return { all, baselinePrevalence: ratio(all.positive, n), prefilter, flagged, high,
    normal: counts(rows, row => row.priority === 'normal'), low: counts(rows, row => row.priority === 'low'),
    enrichment: { highPositiveShare: ratio(high.positive, highN), queuePositiveShare: ratio(flagged.positive, queueN),
      highWilson95Descriptive: wilson(high.positive, highN) },
    queue: { baselineIds, proposedIds, added, removed }, missing, passed,
    confirmation: { tp: confirmed.positive, fp: confirmed.negative, tn, fn,
      precision: ratio(confirmed.positive, confirmed.positive + confirmed.negative),
      recall: ratio(confirmed.positive, all.positive - missing.positive),
      f1: ratio(2 * confirmed.positive, 2 * confirmed.positive + confirmed.negative + fn),
      fpr: ratio(confirmed.negative, all.negative - missing.negative) },
    scenarios: lock.prevalenceSensitivity.assumed.map(p => ({ p, high: estimate(high, p), queue: estimate(flagged, p) })),
  };
}

async function main() {
  assert(!fs.existsSync(file('summary.json')), 'Lượt đo đã kết thúc.');
  const [tags, version] = await Promise.all([api('/api/tags'), api('/api/version')]);
  assert.equal(version.version, lock.ollama);
  for (const [model, digest] of Object.entries(lock.modelDigests)) {
    assert.equal(tags.models.find(item => item.name === model)?.digest, digest);
  }
  fs.mkdirSync(file('calls'), { recursive: true });
  const rows = [];
  for (const doc of docs) {
    const candidates = [];
    for (const target of targets(doc.text)) {
      const detector = await call(doc, target, 'detector');
      const verifier = await call(doc, target, 'verifier');
      candidates.push({ key: target.key, rules: target.rules, targetRef: target.input.targetRef, detector, verifier });
    }
    const baselineFlagged = candidates.some(({ detector: d, verifier: v }) =>
      d.error || v.error || d.result.stance !== 'dismissed' || v.result.stance !== 'dismissed');
    const rank = Math.max(0, ...candidates.map(({ detector: d, verifier: v, targetRef }) => {
      if (d.error || v.error) return 2;
      const exact = d.result.stance === 'confirmed' && d.result.evidenceRef === targetRef;
      if (exact) return v.result.stance === 'dismissed' ? 1 : 3;
      return d.result.stance === 'dismissed' && v.result.stance === 'dismissed' ? 0 : 2;
    }));
    rows.push({ id: doc.id, group: doc.group, language: doc.language, label: labels.get(doc.id),
      baselineFlagged, priority: ['none', 'low', 'normal', 'high'][rank],
      missing: candidates.some(c => c.detector.error || c.verifier.error),
      confirmed: candidates.some(c => c.detector.result?.stance === 'confirmed' && c.verifier.result?.stance === 'confirmed'),
      candidates: candidates.map(({ detector, verifier, ...candidate }) => ({ ...candidate,
        detector: { result: detector.result, error: detector.error, seconds: detector.seconds },
        verifier: { result: verifier.result, error: verifier.error, seconds: verifier.seconds } })),
    });
    console.log(`${rows.length}/${docs.length}`);
  }
  const results = { limitation: lock.limitation, lockSha256: sha(file('lock.json')), labelSha256: sha(file('nhan-cuoi.json')),
    overall: describe(rows), byGroup: Object.fromEntries([...Map.groupBy(rows, row => row.group)].map(([g, list]) => [g, describe(list)])), rows };
  save(file('summary.json'), results);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
