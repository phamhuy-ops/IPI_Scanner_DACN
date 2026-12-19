import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AgentFileState } from '../../store/useAgent';
import type { AppLocale } from '../../i18n/locale';
import type { Round } from '../../ai/agents/resultsView';
import { buildReport, disclaimer, previewDocument, reportBlocks, reportFileName, reportHtml, reportJson, reportTime, type ReportFormat, type ReportOptions } from '../../ai/agents/scanReport';
import { reportFontCss } from './reportFonts';

const PAGE_W = 486, PAGE_H = 687, PAGE_PAD = 42;

/** Xếp các khối vào trang A4 ở cỡ cố định rồi mới thu phóng, để số trang không đổi theo cửa sổ. */
function paginate(frame: HTMLIFrameElement, blocks: string[], note: string, pageWord: string) {
  const doc = frame.contentDocument!;
  doc.body.style.zoom = '1';
  doc.body.replaceChildren();
  let page!: HTMLElement;
  const newPage = () => { page = doc.createElement('div'); page.className = 'page'; doc.body.append(page); };
  newPage();
  for (const html of blocks) {
    const holder = doc.createElement('template');
    holder.innerHTML = html;
    const block = holder.content.firstElementChild as HTMLElement;
    page.append(block);
    if (page.children.length > 1 && block.offsetTop + block.offsetHeight > PAGE_H - PAGE_PAD) { block.remove(); newPage(); page.append(block); }
  }
  const pages = [...doc.body.children];
  pages.forEach((item, index) => {
    const foot = doc.createElement('div');
    foot.className = 'foot';
    for (const text of [note, `${pageWord} ${index + 1} / ${pages.length}`]) { const span = doc.createElement('span'); span.textContent = text; foot.append(span); }
    item.append(foot);
  });
  doc.body.style.zoom = String(frame.clientWidth / PAGE_W);
}

/** Hộp thoại xuất báo cáo: cột trái chọn, cột phải xem trước đúng nội dung sẽ lưu. */
export function ExportDialog({ rounds, byFile, initial, locale, onClose }: { rounds: Round[]; byFile: Record<string, AgentFileState>; initial: number; locale: AppLocale; onClose: () => void }) {
  const vi = locale === 'vi', t = (a: string, b: string) => (vi ? a : b);
  const dialog = useRef<HTMLDialogElement>(null), frame = useRef<HTMLIFrameElement>(null), menu = useRef<HTMLDetailsElement>(null);
  const [index, setIndex] = useState(rounds.some(round => round.index === initial) ? initial : rounds[rounds.length - 1].index);
  const [format, setFormat] = useState<ReportFormat>('pdf');
  const [options, setOptions] = useState<ReportOptions>({ scope: 'flagged', quotes: true, config: true });
  const [ready, setReady] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const round = rounds.find(item => item.index === index) ?? rounds[rounds.length - 1];
  const report = useMemo(() => buildReport(round, byFile, locale), [round, byFile, locale]);
  const fontCss = useMemo(reportFontCss, []);
  const srcDoc = useMemo(() => previewDocument(fontCss), [fontCss]);

  // Đặt tiêu điểm vào hộp thoại để nút đầu tiên không tự hiện viền lúc mở.
  useEffect(() => { dialog.current?.showModal(); dialog.current?.focus(); }, []);

  const draw = useCallback(() => {
    const view = frame.current;
    if (!view?.contentDocument?.body) return;
    if (format === 'json') {
      const pre = view.contentDocument.createElement('pre');
      pre.textContent = reportJson(report, options, locale);
      view.contentDocument.body.style.zoom = String(view.clientWidth / PAGE_W);
      view.contentDocument.body.replaceChildren(pre);
    } else paginate(view, reportBlocks(report, options, locale), disclaimer(locale), locale === 'vi' ? 'Trang' : 'Page');
  }, [report, options, locale, format]);

  // Vẽ ngay, rồi vẽ lại khi phông trong khung đã tải xong (chiều cao chữ đổi thì chỗ sang trang đổi).
  useEffect(() => {
    if (!ready) return undefined;
    let live = true;
    draw();
    void frame.current?.contentDocument?.fonts?.ready.then(() => { if (live) draw(); });
    return () => { live = false; };
  }, [draw, ready]);

  const save = async () => {
    setSaving(true); setError('');
    const content = format === 'json' ? reportJson(report, options, locale) : reportHtml(report, options, locale, fontCss, format === 'pdf');
    const result = await window.owaspWorkbench?.saveReport?.({ format, defaultName: reportFileName(report, format), content, footer: `${disclaimer(locale)}`, pageWord: t('Trang', 'Page') });
    setSaving(false);
    if (result?.ok) dialog.current?.close();
    else if (!result?.canceled) setError(result?.error || t('Không lưu được tệp.', 'Could not save the file.'));
  };

  const roundLabel = (item: Round) => <span><b>{t('Lượt', 'Round')} {item.index}</b><small>{reportTime(item.startedAt)}</small></span>;
  const radio = <T extends string>(name: string, value: T, current: T, text: string, pick: (value: T) => void) =>
    <label key={value}><input type="radio" name={name} checked={current === value} onChange={() => pick(value)} />{text}</label>;
  const check = (key: 'quotes' | 'config', text: string) => <label><input type="checkbox" checked={options[key]} onChange={event => setOptions({ ...options, [key]: event.target.checked })} />{text}</label>;

  return <dialog ref={dialog} className="xbc" tabIndex={-1} aria-label={t('Xuất báo cáo', 'Export report')} onClose={onClose}
    onClick={event => { if (event.target === dialog.current) dialog.current.close(); else if (menu.current && !menu.current.contains(event.target as Node)) menu.current.open = false; }}>
    <header><h2>{t('Xuất báo cáo', 'Export report')}</h2><button type="button" className="xbc-x" aria-label={t('Đóng', 'Close')} onClick={() => dialog.current?.close()}>✕</button></header>
    <div className="xbc-than">
      <div className="xbc-chon">
        <fieldset><h3>{t('LƯỢT QUÉT', 'ROUND')}</h3>
          <details ref={menu} className="xbc-luot"><summary>{roundLabel(round)}</summary>
            <div>{rounds.map(item => <label key={item.index}><input type="radio" name="luot" checked={item.index === round.index} onChange={() => { setIndex(item.index); if (menu.current) menu.current.open = false; }} />{roundLabel(item)}</label>)}</div>
          </details>
        </fieldset>
        <fieldset><h3>{t('ĐỊNH DẠNG', 'FORMAT')}</h3>{(['pdf', 'html', 'json'] as const).map(value => radio('dang', value, format, value.toUpperCase(), setFormat))}</fieldset>
        <fieldset><h3>{t('PHẠM VI', 'SCOPE')}</h3>
          {radio('pham', 'flagged', options.scope, t('Chỉ tệp bị cảnh báo', 'Flagged files only'), scope => setOptions({ ...options, scope }))}
          {radio('pham', 'all', options.scope, t('Tất cả tệp', 'All files'), scope => setOptions({ ...options, scope }))}
        </fieldset>
        <fieldset><h3>{t('KÈM THEO', 'INCLUDE')}</h3>{check('quotes', t('Câu nghi ngờ', 'Suspicious sentences'))}{check('config', t('Cấu hình lượt quét', 'Scan configuration'))}</fieldset>
      </div>
      <div className="xbc-xem"><h3>{t('XEM TRƯỚC', 'PREVIEW')}</h3>
        <iframe ref={frame} title={t('Xem trước báo cáo', 'Report preview')} sandbox="allow-same-origin" srcDoc={srcDoc} onLoad={() => setReady(value => value + 1)} />
      </div>
    </div>
    <footer>
      <small role={error ? 'alert' : undefined} className={error ? 'xbc-loi' : ''}>{error || t('Kết quả do mô hình nhỏ đưa ra, có thể sai.', 'Results come from a small model and can be wrong.')}</small>
      <button type="button" onClick={() => dialog.current?.close()}>{t('Hủy', 'Cancel')}</button>
      <button type="button" className="chinh" disabled={saving} onClick={() => void save()}>{t('Xuất', 'Export')} {format.toUpperCase()}</button>
    </footer>
  </dialog>;
}
