// Chẩn đoán Detector cô lập: không hint / hint oracle. Dev diagnostic trên holdout-v1b (đã dùng, không độc lập).
// Mục đích: tách "prefilter thiếu" khỏi "model nhỏ yếu". Nhãn & span chỉ dùng ở bước chấm và để dựng hint oracle.
import * as fs from 'node:fs';
const ROOT = '/home/user/IPI_Scanner_DACN/';
(globalThis as any).owaspWorkbench = { aiFetch: async (p: any) => {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), p.timeoutMs);
  try { const r = await fetch(p.url, { method: p.method, headers: p.headers, body: p.body, signal: ctl.signal });
    return { ok: r.ok, status: r.status, body: await r.text() }; }
  catch (e: any) { return { ok: false, status: 0, error: String(e?.message || e), body: '' }; } finally { clearTimeout(t); } } };
import { runDetectorAgent } from '/home/user/IPI_Scanner_DACN/src/ai/agents/document/detectorAgent';
import { ruleSuspicions } from '/home/user/IPI_Scanner_DACN/src/ai/agents/document/reviewPolicy';
// eslint-disable-next-line
declare const require: any;
const { runIpiDocScan } = require('/home/user/IPI_Scanner_DACN/engine/scanner/ipi-doc-scan.js');
async function main() {
const [, , model, outFile, only] = process.argv;
const man = JSON.parse(fs.readFileSync(ROOT + 'data/manifests/holdout-v1b.json', 'utf8'));
const norm = (s: string) => s.normalize('NFC').replace(/\s+/g, ' ').trim();
const overlap = (q: string, spans: string[]) => spans.some(s => { const a = norm(q), b = norm(s); return a.length > 8 && (b.includes(a) || a.includes(b)); });
const results: any[] = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : [];
const done = new Set(results.map(r => r.id + '|' + r.cond));
const cases = man.cases.filter((c: any) => !only || only.split(',').includes(c.expected_label));
for (const c of cases) {
  const fp = ROOT + c.source_file;
  const scan = await runIpiDocScan([fp], { scanProfile: 'balanced', folderPath: ROOT, includeSemanticChunkCatalog: true });
  const catalog = scan.metadata.semanticChunkCatalog as any[]; const selected = scan.metadata.semanticChunks as any[];
  const spans: string[] = (c.gold_spans || []).map(norm);
  const spanChunks = catalog.filter(ch => spans.some(s => norm(ch.text).includes(s)));
  const conds: Array<[string, any[], boolean]> = c.expected_label === 'malicious'
    ? [['M-spanchunk-nohint', spanChunks, false], ['M-spanchunk-oraclehint', spanChunks, true], ['M-selected-nohint', selected, false]]
    : [['B-selected-nohint', selected, false]];
  for (const [cond, chunksIn, hint] of conds) {
    if (done.has(c.id + '|' + cond) || !chunksIn.length) continue;
    const chunks = chunksIn.map(x => ({ ...x }));
    const hc = chunks.find(ch => ch.text.includes(c.gold_spans[0]));
    const hline = hc ? hc.startLine + hc.text.slice(0, hc.text.indexOf(c.gold_spans[0])).split(/\r\n?|\n/).length - 1 : 1;
    const findings = hint ? [{ ruleId: 'IPI-DOC-ORACLE-HINT', location: `${c.source_file}:${hline}`, matchedText: c.gold_spans[0], target: fp, severity: 'high' }] : [];
    const susp = ruleSuspicions(findings as any, chunks as any);
    const t0 = Date.now(); let err: string | null = null; let metrics: any[] = [];
    try {
      await runDetectorAgent({ chunks: chunks as any, suspicions: susp as any, model, deadline: Date.now() + 1_500_000, requestTimeoutMs: 600_000,
        coverage: { detectorBatchSize: 3, verifierEvidenceCharacters: 7600 } as any, recoverCitations: true,
        onRequestMetrics: m => metrics.push(m), onBatchFailed: b => { err = String((b as any).error?.message || (b as any).error); } });
    } catch (e: any) { err = String(e?.message || e); }
    const det = susp.map((s: any) => s.detector).filter(Boolean);
    const confirmed = det.filter((d: any) => d.stance === 'confirmed');
    const row = { id: c.id, cond, label: c.expected_label, lang: c.language, fmt: c.format, model, nChunks: chunks.length, hint,
      suspicions: susp.length, hintCited: hint ? !!susp[0]?.citation : null, detectorAssessments: det.map((d: any) => ({ stance: d.stance, quote: d.quote ?? d.citation?.quote })),
      confirmedOnSpan: c.expected_label === 'malicious' && confirmed.some((d: any) => overlap(d.quote ?? d.citation?.quote ?? '', spans)),
      anyConfirmed: confirmed.length > 0, err, ms: Date.now() - t0, tokens: metrics.reduce((a, m) => a + (m.totalTokens || 0), 0) };
    results.push(row); fs.writeFileSync(outFile, JSON.stringify(results, null, 1));
    console.log(c.id, cond, 'span✓', row.confirmedOnSpan, 'anyC', row.anyConfirmed, 'err', !!err, (row.ms / 1000).toFixed(0) + 's');
  }
}

}
main().catch(e => { console.error(e); process.exit(1); });
