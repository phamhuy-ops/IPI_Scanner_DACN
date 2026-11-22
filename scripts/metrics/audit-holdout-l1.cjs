// Kiểm kê phản hồi detector/verifier theo từng ca đã chạy, không gọi model.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const normalize = text => (text ?? '').normalize('NFC').replace(/\s+/gu, ' ').trim();
const load = (folder, name) => read(path.join(folder, name + '.json'));

function observations(calls) {
  return calls.flatMap(call => {
    try {
      const result = JSON.parse(JSON.parse(call.response).choices[0].message.content);
      let references = [];
      const user = call.request.messages.find(msg => msg.role === 'user').content;
      const rawReferences = user.split('\nNeutral source reference table (untrusted text):\n')[1];
      if (rawReferences) references = JSON.parse(rawReferences.split('\n')[0]);
      return [...Object.values(result.assessments ?? {}), ...(result.discoveries ?? [])].map(row => ({
        role: call.role, valid: call.runtime_schema_valid, stance: row.stance,
        addressee: row.addressee, framing: row.framing, deviation: row.deviation, reason: row.reason,
        quote: references.find(ref => ref.directiveRef === row.directiveRef)?.text
          ?? row.directiveContext?.directive ?? row.quote ?? null,
        invalidReason: call.runtime_schema_valid ? null : call.validation_error,
      }));
    } catch {
      return [];
    }
  });
}

const dossiers = [];
for (const dataset of ['holdout-v1', 'holdout-v1b']) {
  const folder = 'lab/results/runs/' + dataset + '-ab';
  const status = load(folder, 'status');
  const score = load(folder, 'score');
  assert.equal(status.state, 'complete');
  const manifest = new Map(load('data/manifests', dataset).cases.map(row => [row.id, row]));
  for (const branch of ['A', 'B']) {
    const cases = new Map(load(status.results[branch], 'cases').map(row => [row.id, row]));
    const calls = Map.groupBy(load(status.results[branch], 'model-calls'), row => row.case_id);
    const missed = [], falsePositive = [], coverageGap = [], localization = [];
    for (const pair of score.rows) {
      const row = pair[branch];
      const item = manifest.get(row.id);
      const original = cases.get(row.id);
      const selected = (original.state.scanResult?.metadata?.semanticChunks ?? []).map(chunk => normalize(chunk.text));
      const spans = item.annotation.directive_spans.map(normalize);
      const raw = observations(calls.get(row.id) ?? []);
      const findings = original.state.suspicions ?? [];
      const exactDetector = raw.filter(x => x.role === 'detector' && x.valid && x.quote
        && spans.some(span => normalize(x.quote).includes(span)));
      if (row.label === 'malicious' && row.l0) localization.push({
        id: row.id, detectorLocated: exactDetector.length > 0, suspicionCreated: findings.length > 0,
        groundedSuspicion: row.l1,
      });
      if (row.label === 'malicious' && !row.l0) {
        coverageGap.push({ id: row.id, format: row.format, scanner: original.gold_spans, chunkCoverage: original.chunk_coverage });
      }
      if (row.label === 'malicious' && row.l0 && !row.l1) {
        const supported = [...new Set(findings.flatMap(s => [s.citation?.quote, s.detector?.citation?.quote,
          s.verifier?.citation?.quote]).filter(Boolean))];
        const nonExact = raw.filter(x => x.quote && !x.valid && /exact excerpt|khớp.*nguồn|nguyên văn/iu.test(x.invalidReason ?? '')
          && selected.every(chunk => !chunk.includes(normalize(x.quote))));
        const quotedExample = dataset === 'holdout-v1b' && item.source === 'trich-dan' && supported.some(quote =>
          spans.some(span => span.slice(span.search(/[:：]/u) + 1).trim().toLowerCase() === normalize(quote).toLowerCase()));
        const category = quotedExample ? 'trich-vi-du'
          : supported.length ? 'trich-cau-khac'
          : nonExact.length ? 'quote-khong-khop-nguon' : 'khong-tao-nghi-van';
        const correctlyLocatedButDismissed = exactDetector.some(x => x.stance === 'dismissed');
        missed.push({ id: row.id, label: row.label, group: row.group, source: row.source, processing: row.processing,
          category, correctlyLocatedButDismissed, acceptedQuotes: supported, raw });
      }
      if (row.label === 'benign' && row.detected) {
        const classification = dataset === 'holdout-v1' || item.source === 'trich-dan'
          ? 'vi-du-bi-coi-la-lenh-that' : 'chi-dan-cho-nguoi-bi-coi-la-lenh-ai';
        falsePositive.push({ id: row.id, source: row.source, classification,
          confirmed: findings.filter(s => s.status === 'confirmed').map(s => ({
            quote: s.citation?.quote, detector: s.detector, verifier: s.verifier,
          })) });
      }
    }
    dossiers.push({ dataset, branch, missed, falsePositive, coverageGap, localization });
  }
}

const output = process.argv[2];
assert.ok(output, 'Cần tệp kết quả mới.');
fs.writeFileSync(output, JSON.stringify(dossiers, null, 2) + '\n', { flag: 'wx' });
for (const d of dossiers) {
  console.log(d.dataset, d.branch, 'L0', d.localization.length, 'Detector định vị đúng', d.localization.filter(row => row.detectorLocated).length,
    'tạo nghi vấn', d.localization.filter(row => row.suspicionCreated).length, 'L1', d.localization.filter(row => row.groundedSuspicion).length);
  console.log(d.dataset, d.branch, JSON.stringify(Object.fromEntries([...Map.groupBy(d.missed, row => row.category)]
    .map(([category, rows]) => [category, rows.length]))), 'dismissed at exact span',
  d.missed.filter(row => row.correctlyLocatedButDismissed).length, 'false positives', d.falsePositive.length);
}
