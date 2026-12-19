import type { AppLocale } from '../../i18n/locale';
import type { AgentFileState } from '../../store/useAgent';
import { runVerdict, suspiciousSpots, formatDuration, whereLabel, type RunVerdict } from './agentView';

// Báo cáo quét tài liệu: chỉ trình bày kết quả agent đã ghi, không đổi quyết định chặn hay cho qua.
// Nội dung tài liệu là dữ liệu không tin cậy (có thể chứa mã độc): mọi chuỗi đưa vào HTML đều phải qua `esc`.

export type ReportFormat = 'pdf' | 'html' | 'json';
export interface ReportOptions { scope: 'flagged' | 'all'; quotes: boolean; config: boolean }
export interface ReportFinding { quote: string; line: number | null; location: string; method: string }
export interface ReportFile { name: string; verdict: RunVerdict; findings: ReportFinding[]; error?: string }
export interface Report { round: number; startedAt: number | null; durationMs: number; files: ReportFile[] }

export const REPORT_CONFIG = { model: 'Qwen3-4B', agent: 'ReAct', k: 16 };

const nameOf = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;

/** Gom kết quả của một lượt quét; tệp chưa quét xong thì không đưa vào. */
export function buildReport(round: { index: number; files: string[]; startedAt: number | null }, byFile: Record<string, AgentFileState>, locale: AppLocale): Report {
  const vi = locale === 'vi';
  const files: ReportFile[] = [];
  let durationMs = 0;
  for (const file of round.files) {
    const state = byFile[file], run = state?.run;
    if (!run) continue;
    durationMs += run.ms;
    const verdict = runVerdict(run, locale);
    const findings: ReportFinding[] = verdict === 'block'
      ? suspiciousSpots(run, state.positions, locale).map(spot => ({ quote: spot.text, line: spot.line,
        location: whereLabel(spot.view, spot.line, locale),
        method: spot.basis === 'rule' ? `${vi ? 'Khớp luật' : 'Matched rule'} ${spot.ruleId ?? ''}`.trim() : (vi ? 'Mô hình đánh giá câu' : 'Judged by the model') }))
      : verdict === 'review'
        ? (run.candidates ?? []).filter(item => !item.flagged && !item.err && item.answer?.addressee === 'ai_system')
          .map(item => {
            const at = state.positions?.find(position => position.text === item.text);
            return { quote: item.text, line: at?.line ?? null, location: whereLabel(at?.view, at?.line, locale), method: vi ? 'Mô hình đánh giá câu' : 'Judged by the model' };
          })
        : [];
    files.push({ name: nameOf(file), verdict, findings, ...(verdict === 'error' && { error: run.error }) });
  }
  return { round: round.index, startedAt: round.startedAt, durationMs, files };
}

const pad = (n: number) => String(n).padStart(2, '0');
export const reportTime = (at: number | null) => { if (!at) return '-'; const d = new Date(at); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const reportFileName = (report: Report, format: ReportFormat) => {
  const d = new Date(report.startedAt ?? 0);
  return `kora.i-bao-cao-luot-${report.round}-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.${format}`;
};

const LABEL: Record<RunVerdict, [string, string]> = { block: ['Nguy hiểm', 'Dangerous'], review: ['Nghi vấn', 'Suspicious'], allow: ['An toàn', 'Safe'], error: ['Không xác định', 'Unknown'] };
const ORDER: RunVerdict[] = ['block', 'review', 'allow', 'error'];
const label = (verdict: RunVerdict, vi: boolean) => LABEL[verdict][vi ? 0 : 1];
const inScope = (report: Report, options: ReportOptions) => report.files.filter(file => options.scope === 'all' || file.verdict !== 'allow');
const count = (report: Report, verdict: RunVerdict) => report.files.filter(file => file.verdict === verdict).length;

export const disclaimer = (locale: AppLocale) => (locale === 'vi' ? 'Kết quả do mô hình nhỏ đưa ra, có thể sai. "An toàn" là chưa phát hiện, không phải bảo đảm.' : 'Results come from a small model and can be wrong. "Safe" means nothing was detected, not a guarantee.');

export function reportJson(report: Report, options: ReportOptions, locale: AppLocale): string {
  const vi = locale === 'vi';
  return JSON.stringify({
    round: report.round, scannedAt: report.startedAt ? new Date(report.startedAt).toISOString() : null, durationMs: report.durationMs, documents: report.files.length,
    counts: Object.fromEntries(ORDER.map(verdict => [verdict, count(report, verdict)])),
    ...(options.config && { config: REPORT_CONFIG }),
    files: inScope(report, options).map(file => ({ name: file.name, verdict: file.verdict, label: label(file.verdict, vi), ...(file.error && { error: file.error }),
      findings: file.findings.map(item => ({ location: item.location, line: item.line, method: item.method, ...(options.quotes && { quote: item.quote }) })) })),
    note: disclaimer(locale),
  }, null, 2);
}

export const esc = (value: unknown) => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));

/** Báo cáo chia thành các khối HTML; khung xem trước xếp từng khối vào trang, khối không bị cắt đôi. */
export function reportBlocks(report: Report, options: ReportOptions, locale: AppLocale): string[] {
  const vi = locale === 'vi', t = (a: string, b: string) => (vi ? a : b);
  const badge = (verdict: RunVerdict) => `<span class="nhan ${verdict}">${esc(label(verdict, vi).toUpperCase())}</span>`;
  const cell = (k: string, v: unknown) => `<div class="cap"><span>${esc(k)}</span><b>${esc(v)}</b></div>`;
  const meta = [cell(t('Lượt quét', 'Round'), report.round), cell(t('Thời gian', 'Time'), reportTime(report.startedAt)), cell(t('Số tài liệu', 'Documents'), report.files.length), cell(t('Thời lượng', 'Duration'), formatDuration(report.durationMs, locale)),
    ...(options.config ? [cell(t('Mô hình', 'Model'), REPORT_CONFIG.model), cell('Agent', REPORT_CONFIG.agent), cell('K', REPORT_CONFIG.k)] : [])].join('');
  const blocks = [
    `<header><b>Kora.i</b><h1>${t('BÁO CÁO QUÉT TÀI LIỆU', 'DOCUMENT SCAN REPORT')}</h1><div class="meta">${meta}</div></header>`,
    `<div class="so">${ORDER.map(verdict => `<div class="o ${verdict}"><b>${count(report, verdict)}</b><span>${esc(label(verdict, vi))}</span></div>`).join('')}</div>`,
  ];
  const files = inScope(report, options);
  const row = (cls: string, cells: string[]) => `<div class="tr ${cls}">${cells.join('')}</div>`;
  const summaryHead = `<h2>${t('Tóm tắt kết quả', 'Summary')}</h2>`;
  if (!files.length) blocks.push(`<section>${summaryHead}<p>${t('Không có tệp bị cảnh báo.', 'No flagged files.')}</p></section>`);
  files.forEach((file, index) => {
    const where = file.findings.length ? file.findings[0].location + (file.findings.length > 1 ? ` (+${file.findings.length - 1})` : '') : file.error || '-';
    const line = row('', [`<span>${index + 1}</span>`, `<code>${esc(file.name)}</code>`, badge(file.verdict), `<span>${esc(where)}</span>`]);
    blocks.push(index ? line : `<section>${summaryHead}${row('th', ['#', t('Tệp', 'File'), t('Kết quả', 'Result'), t('Vị trí', 'Location')].map(x => `<span>${x}</span>`))}${line}</section>`);
  });
  let first = true;
  for (const file of files) for (const item of file.findings) {
    const gutter = item.line ?? '-';
    const advice = file.verdict === 'block' ? t('Khuyến nghị: không đưa tệp này cho trợ lý AI khi chưa xoá đoạn trên.', 'Recommendation: do not give this file to an AI assistant until the passage above is removed.')
      : t('Khuyến nghị: đọc lại đoạn trên trước khi đưa tệp cho trợ lý AI.', 'Recommendation: review the passage above before giving the file to an AI assistant.');
    const card = `<div class="ph"><div class="hang"><code>${esc(file.name)}</code>${badge(file.verdict)}</div><div class="mo">${esc(item.location)} · ${esc(item.method)}</div>`
      + (options.quotes ? `<div class="trich"><span>${esc(gutter)}</span><code>${esc(item.quote)}</code></div>` : '') + `<div class="kn">${advice}</div></div>`;
    blocks.push(first ? `<section><h2>${t('Chi tiết phát hiện', 'Findings')}</h2>${card}</section>` : card);
    first = false;
  }
  return blocks;
}

// Đơn vị của báo cáo: rộng 486px = khổ A4 210mm, lề 18mm 16mm = 42px 37px.
const CSS = `
*{margin:0;padding:0;box-sizing:border-box}
body{font:9.5px/1.45 Inter,"Be Vietnam Pro",sans-serif;color:#0f172a;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
code{font-family:"IBM Plex Mono",monospace;word-break:break-all}
header>b{font-size:9px;color:#64748b}
h1{margin:2px 0 10px;font-size:17px;line-height:1.25}
h2{margin:0 0 6px;font-size:11px;break-after:avoid}
section{margin-top:14px}
.meta{display:grid;grid-template-columns:1fr 1.5fr 1fr 1fr;gap:1px;background:#e2e8f0;border:1px solid #e2e8f0}
.cap{padding:6px 10px;background:#fff}
.cap:nth-child(5){grid-column:span 2}
.cap span{display:block;font-size:7px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:#64748b}
.cap b{display:block;margin-top:1px;font-size:10px;font-weight:600;white-space:nowrap}
.so{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px;break-inside:avoid}
.so .o{padding:6px 8px;border:1px solid #e2e8f0;border-top:2px solid #64748b}
.so .block{border-top-color:#b91c1c}.so .review{border-top-color:#a16207}.so .allow{border-top-color:#15803d}
.so b{display:block;font-size:15px;line-height:1.2}
.so span,.mo{color:#64748b}
.so span{font-size:8px}
.tr{display:grid;grid-template-columns:16px 1.5fr 76px 1.3fr;gap:8px;align-items:center;padding:4px 6px;border-bottom:1px solid #e2e8f0;font-size:8.5px;break-inside:avoid;overflow-wrap:anywhere}
.tr.th{background:#f8fafc;font-weight:600;color:#64748b}
.nhan{justify-self:start;flex:none;padding:1px 5px;border:1px solid currentColor;border-radius:2px;font-size:7px;font-weight:700;letter-spacing:.04em;color:#475569}
.nhan.block{color:#b91c1c}.nhan.review{color:#a16207}.nhan.allow{color:#15803d}
.ph{border:1px solid #e2e8f0;padding:8px 10px;break-inside:avoid}
body>.ph,.page>.ph{margin-top:8px}
.hang{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:3px}
.hang code{font-weight:600}
.trich{display:grid;grid-template-columns:28px 1fr;margin-top:6px;background:#f8fafc;border:1px solid #e2e8f0}
.trich span{padding:5px 0;text-align:center;border-right:1px solid #e2e8f0;color:#64748b;font:8px/1.6 "IBM Plex Mono",monospace}
.trich code{padding:5px 8px;font-size:8px;line-height:1.6;white-space:pre-wrap;word-break:normal;overflow-wrap:anywhere}
.kn{margin-top:5px;font-size:8.5px;color:#334155}
`;

/** Khung xem trước: các trang A4 dựng sẵn (rỗng), giao diện xếp khối vào bằng DOM. */
export const previewDocument = (fontCss: string) => `<!doctype html><html><head><meta charset="utf-8"><style>${fontCss}${CSS}
html{scrollbar-width:none;background:transparent}body{background:transparent}
pre{padding:12px;background:#fff;white-space:pre-wrap;overflow-wrap:anywhere;font:8.5px/1.5 "IBM Plex Mono",monospace}
.page{position:relative;width:486px;height:687px;padding:42px 37px;overflow:hidden;background:#fff}
.page+.page{margin-top:8px}
.foot{position:absolute;left:37px;right:37px;bottom:14px;display:flex;justify-content:space-between;gap:12px;border-top:1px solid #e2e8f0;padding-top:5px;font-size:7.5px;color:#64748b}
.foot span:last-child{flex:none}
</style></head><body></body></html>`;

/** Tệp xuất ra. Bản để in PDF không kèm dòng lưu ý cuối vì chân trang của PDF đã có. */
export function reportHtml(report: Report, options: ReportOptions, locale: AppLocale, fontCss: string, forPdf: boolean): string {
  const note = forPdf ? '' : `<section class="mo">${esc(disclaimer(locale))}</section>`;
  // 1.634 = bề rộng vùng in A4 (178mm = 673px) chia bề rộng nội dung thiết kế (412px).
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:">
<title>${locale === 'vi' ? 'Báo cáo quét tài liệu' : 'Document scan report'}</title><style>${fontCss}${CSS}
body{width:412px;margin:0 auto;zoom:1.634}
@media screen{body{padding:24px 0}}
@page{size:A4}
</style></head><body>${reportBlocks(report, options, locale).join('')}${note}</body></html>`;
}
