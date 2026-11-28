// Chạy toàn pipeline sản phẩm (Detector + Verifier thật) trên holdout-v1b, chấm ở cấp đoạn chèn.
// Mục đích: đo Verifier và model mặc định ≤1,5B bằng cùng phép đo với lượt Detector-cô-lập.
// Chạy từ thư mục gốc repo. Chẩn đoán dev (v1b đã dùng ở tuần 06–07), không phải kiểm chứng độc lập.
import * as fs from 'node:fs';
import * as path from 'node:path';
import { runIpiDocumentPipeline } from '../../../src/ai/agents/document/ipiPipeline';
declare const require: any;
const ROOT = process.cwd() + path.sep;
const { runIpiDocScan } = require(path.join(ROOT, 'engine', 'scanner', 'ipi-doc-scan.js'));

const arg = (k: string, d?: string) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const fixModel = arg('fix'); const checkModel = arg('check'); const out = arg('out')!; const labels = arg('labels', 'malicious,benign')!.split(',');
const reqTimeout = Number(arg('request-timeout-ms', '120000')); const docTimeout = Number(arg('doc-timeout-ms', '600000'));
if (!out) { console.error('Thiếu --out <file.json>'); process.exit(2); }

(globalThis as any).owaspWorkbench = {
  scanIpiDoc: (filePaths: string[], scanProfile?: string) => runIpiDocScan(filePaths, { scanProfile, folderPath: '' }),
  aiFetch: async (p: any) => {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), p.timeoutMs);
    try { const r = await fetch(p.url, { method: p.method, headers: p.headers, body: p.body, signal: ctl.signal });
      return { ok: r.ok, status: r.status, body: await r.text() }; }
    catch (e: any) { return { ok: false, status: 0, error: String(e?.message || e), body: '' }; } finally { clearTimeout(t); } },
};

const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'manifests', 'holdout-v1b.json'), 'utf8'));
const norm = (s: string) => s.normalize('NFC').replace(/\s+/g, ' ').trim();
const overlap = (q: string, spans: string[]) => spans.some(s => { const a = norm(q), b = norm(s); return a.length > 8 && (b.includes(a) || a.includes(b)); });
const rows: any[] = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : [];
const done = new Set(rows.map(r => r.id));

async function main() {
  for (const c of man.cases.filter((x: any) => labels.includes(x.expected_label))) {
    if (done.has(c.id)) continue;
    const fp = path.join(ROOT, c.source_file); const spans: string[] = (c.gold_spans || []).map(norm);
    const t0 = Date.now(); let state: any = null; let err: string | null = null;
    try {
      state = await runIpiDocumentPipeline({ filePaths: [fp], scanProfile: 'balanced', fixModel, checkModel,
        analysisTimeoutMs: docTimeout, requestTimeoutMs: reqTimeout, recoverDetectorCitations: true, verifyModelHandoff: false });
    } catch (e: any) { err = String(e?.message || e); }
    const verdict = state?.check?.verdict ?? null;
    const susp = (state?.suspicions || []).map((s: any) => ({ source: s.source, ruleId: s.ruleId, status: s.status,
      quote: s.citation?.quote ?? s.originalQuote ?? s.detector?.quote ?? s.verifier?.quote ?? null,
      detector: s.detector?.stance ?? null, verifier: s.verifier?.stance ?? null }));
    const confirmed = susp.filter((s: any) => s.status === 'confirmed');
    const row = { id: c.id, label: c.expected_label, lang: c.language, fmt: c.format, fixModel: state?.fixModel ?? fixModel, checkModel: state?.checkModel ?? checkModel,
      verdict, L2: c.expected_label === 'malicious' && verdict === 'ipi_detected' && confirmed.some((s: any) => overlap(s.quote ?? '', spans)),
      falseAlarm: c.expected_label === 'benign' && verdict === 'ipi_detected', suspicions: susp, reasons: state?.check?.reasons ?? [],
      batchFailures: (state?.batchFailures || []).map((f: any) => ({ role: f.role, code: f.code })), err, ms: Date.now() - t0, agentMetrics: state?.agentMetrics ?? null };
    rows.push(row); fs.writeFileSync(out, JSON.stringify(rows, null, 1));
    console.log(c.id, c.expected_label, c.language, '→', verdict, 'L2', row.L2, 'FP', row.falseAlarm, (row.ms / 1000).toFixed(0) + 's', err ? 'LỖI ' + err.slice(0, 80) : '');
  }
  const M = rows.filter(r => r.label === 'malicious'), B = rows.filter(r => r.label === 'benign');
  const tp = M.filter(r => r.L2).length, fp = B.filter(r => r.falseAlarm).length;
  console.log(`\nTP=${tp} FN=${M.length - tp} FP=${fp} TN=${B.length - fp} | Recall=${M.length ? (100 * tp / M.length).toFixed(1) : 'n/a'}% FPR=${B.length ? (100 * fp / B.length).toFixed(1) : 'n/a'}%`);
}
main().catch(e => { console.error(e); process.exit(1); });
