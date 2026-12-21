import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { buildBlocks, excerpt, markSegments, paginate, withUnplaced, type Cell, type PreviewBlock } from '../../ai/agents/docPreview';
import { PdfPages } from './PdfPages';
import { flaggedDocs, type FlaggedDoc as Doc } from '../../ai/agents/flaggedDocs';
import { docName } from '../../ai/agents/resultsView';
import type { AgentFileState } from '../../store/useAgent';
import type { AppLocale } from '../../i18n/locale';

const PER_PAGE = 6;
type Preview = { ext: string; text: string; data?: Uint8Array } | null | undefined; // undefined: đang đọc

const NOTES = {
  hidden: ['Đoạn này bị ẩn - người mở tệp không nhìn thấy', 'Hidden - a reader opening the file cannot see this'],
  decoded: ['Chuỗi mã hóa ở trên khi giải mã có nội dung', 'The encoded string above decodes to'],
  unplaced: ['Câu bị gắn cờ (không chỉ ra được chỗ trong văn bản hiển thị)', 'Flagged sentence (its place in the shown text is unknown)'],
} as const;

function Paper({ ext, blocks, needles, locale, page }: { ext: string; blocks: Array<PreviewBlock | null>; needles: string[]; locale: AppLocale; page?: string }) {
  const styled = /^\.?(html?|docx)$/i.test(ext);
  // Chữ đậm và chỗ tô được cắt riêng rồi lồng vào nhau.
  const body = (cell: Cell) => {
    let at = 0;
    return markSegments(cell.text, needles).map((segment, key) => {
      const from = at, to = (at += segment.text.length), parts: Array<string | JSX.Element> = [];
      let done = from;
      for (const [start, end] of cell.bold ?? []) {
        const low = Math.max(start, done), high = Math.min(end, to);
        if (high <= low) continue;
        parts.push(cell.text.slice(done, low), <strong key={low}>{cell.text.slice(low, high)}</strong>);
        done = high;
      }
      parts.push(cell.text.slice(done, to));
      return segment.mark ? <mark key={key}>{parts}</mark> : <span key={key}>{parts}</span>;
    });
  };
  return <article className={`nc-giay ${styled ? 'kieu-html' : 'kieu-txt'}${page ? ' xt-giay' : ''}`}>{blocks.map((block, index) => {
    if (!block) return <p key={index} className="nc-luoc" aria-hidden="true">…</p>;
    if (block.note) return <div key={index} className="nc-an"><small>{NOTES[block.note][locale === 'vi' ? 0 : 1]}</small><p>{body(block)}</p></div>;
    if (block.rows) return <table key={index}><tbody>{block.rows.map((row, at) => <tr key={at}>{row.map((cell, col) => <td key={col}>{body(cell)}</td>)}</tr>)}</tbody></table>;
    if (block.kind === 'li') return <p key={index} className="nc-muc">{body(block)}</p>;
    return block.kind === 'h' ? <h4 key={index}>{body(block)}</h4> : <p key={index}>{body(block)}</p>;
  })}{page && <footer>{page}</footer>}</article>;
}

/** Hộp xem toàn bộ tài liệu: cuộn đọc, nhảy qua lại giữa các đoạn được đánh dấu. */
function Viewer({ doc, ext, pdf, blocks, locale, onClose }: { doc: Doc; ext: string; pdf?: Uint8Array; blocks: PreviewBlock[]; locale: AppLocale; onClose: () => void }) {
  const vi = locale === 'vi';
  const box = useRef<HTMLDivElement>(null), scroller = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0), [count, setCount] = useState(0);
  const marked = () => [...new Set([...(scroller.current?.querySelectorAll('mark') ?? [])].flatMap(mark => (mark.closest('.nc-pdf') ? (mark.dataset.dau ? [mark] : []) : [mark.closest('.nc-an') ?? mark])))] as HTMLElement[];
  const go = (next: number) => {
    const list = marked();
    if (!list.length) return;
    const to = (next + list.length) % list.length;
    const on = list[to], root = scroller.current!;
    root.querySelectorAll('[data-on]').forEach(item => item.removeAttribute('data-on'));
    // Câu PDF vắt qua hai trang có nhiều mảnh cùng nhóm: viền cả các mảnh đó.
    (on.dataset.nhom ? root.querySelectorAll(`.nc-pdf mark[data-nhom="${on.dataset.nhom}"]`) : [on]).forEach(item => item.setAttribute('data-on', ''));
    root.scrollTo({ top: root.scrollTop + list[to].getBoundingClientRect().top - root.getBoundingClientRect().top - 90, behavior: 'smooth' });
    setAt(to);
  };
  const ready = () => { setCount(marked().length); go(0); };
  useEffect(() => { if (!pdf) ready(); }, [blocks, pdf]);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.stopPropagation(); onClose(); }
      if (event.key !== 'Tab') return;
      // Giữ phím Tab trong hộp thoại, không cho nhảy ra trang phía sau.
      const items = [...box.current!.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]')];
      const at = items.indexOf(document.activeElement as HTMLElement);
      event.preventDefault();
      items[at < 0 ? (event.shiftKey ? items.length - 1 : 0) : (at + (event.shiftKey ? -1 : 1) + items.length) % items.length]?.focus();
    };
    window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('keydown', key, true); before?.focus(); };
  }, []);
  return createPortal(<div className="xt-nen" onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="xt" role="dialog" aria-modal="true" aria-label={docName(doc.file)} tabIndex={-1} ref={box}>
      <div className="xt-dau"><b title={doc.file}>{docName(doc.file)}</b><div className="xt-dieu">
        <span>{count ? `${vi ? 'Đánh dấu' : 'Mark'} ${at + 1} / ${count}` : ''}</span>
        <button type="button" onClick={() => go(at - 1)} aria-label={vi ? 'Đoạn đánh dấu trước' : 'Previous mark'}>↑</button>
        <button type="button" onClick={() => go(at + 1)} aria-label={vi ? 'Đoạn đánh dấu sau' : 'Next mark'}>↓</button>
        <button type="button" onClick={onClose} aria-label={vi ? 'Đóng' : 'Close'}>✕</button></div></div>
      <div className="xt-cuon" ref={scroller}>{pdf ? <PdfPages data={pdf} needles={doc.needles} locale={locale} onReady={ready} /> : paginate(blocks).map((items, index, all) => <Paper key={index} ext={ext} blocks={items} needles={doc.needles} locale={locale} page={`${vi ? 'Trang' : 'Page'} ${index + 1} / ${all.length}`} />)}</div>
    </div>
  </div>, document.querySelector('.agent-shell') ?? document.body);
}

export function Evidence({ files, byFile, locale }: { files: string[]; byFile: Record<string, AgentFileState>; locale: AppLocale }) {
  const vi = locale === 'vi';
  const docs = useMemo(() => flaggedDocs(files, byFile, locale), [files, byFile, locale]);
  const [selected, setSelected] = useState<string | null>(null), [viewing, setViewing] = useState(false);
  const found = docs.findIndex(doc => doc.file === selected), index = found < 0 ? 0 : found, current = docs[index] as Doc | undefined;
  const page = Math.floor(index / PER_PAGE), pages = Math.max(1, Math.ceil(docs.length / PER_PAGE));
  const [loaded, setLoaded] = useState<{ file: string; preview: Preview }>({ file: '', preview: undefined });
  const run = current && byFile[current.file]?.run;
  useEffect(() => {
    if (!current) return undefined;
    let live = true;
    const done = (preview: Preview) => { if (live) setLoaded({ file: current.file, preview }); };
    void (window.owaspWorkbench?.docPreview?.(current.file) ?? Promise.resolve(null)).then(done, () => done(null));
    return () => { live = false; };
  }, [current?.file, run]);
  const preview = loaded.file === current?.file ? loaded.preview : undefined;
  const blocks = useMemo(() => (current && preview !== undefined ? withUnplaced(preview ? buildBlocks(preview.ext, preview.text) : [], current.needles) : []), [current, preview]);
  const select = (at: number) => setSelected(docs[Math.max(0, Math.min(docs.length - 1, at))]?.file ?? null);

  return <section className="rs-card rs-evid" style={{ gridArea: 'evid' }} aria-label={vi ? 'Bằng chứng' : 'Evidence'}>
    <div className="nc">
      <div className="nc-trai"><h3>{vi ? 'Bằng chứng' : 'Evidence'}</h3>
        <ul className="nc-ds">{docs.slice(page * PER_PAGE, (page + 1) * PER_PAGE).map(doc => <li key={doc.file}>
          <button type="button" aria-current={doc.file === current?.file} className={`v-${doc.verdict}`} title={doc.file} onClick={() => setSelected(doc.file)}>
            <b>{docName(doc.file)}</b><small>{doc.where}</small><em title={vi ? `${doc.needles.length} câu bị gắn cờ` : `${doc.needles.length} flagged`}>{doc.needles.length}</em></button></li>)}{!docs.length && <li className="nc-trong">{vi ? 'Không có tệp nào bị gắn cờ.' : 'No file was flagged.'}</li>}</ul>
        {pages > 1 && <div className="rs-pager"><button type="button" disabled={page === 0} onClick={() => select((page - 1) * PER_PAGE)} aria-label={vi ? 'Trang trước' : 'Previous page'}>‹</button>
          <span>{page + 1} / {pages}</span><button type="button" disabled={page >= pages - 1} onClick={() => select((page + 1) * PER_PAGE)} aria-label={vi ? 'Trang sau' : 'Next page'}>›</button></div>}
      </div>
      <div className="nc-xem">
        <div className="nc-nhan"><span>{vi ? 'Trích đoạn quanh câu bị gắn cờ' : 'Excerpt around the flagged sentence'}</span>
          <button type="button" className="nc-mo" disabled={!current || preview === undefined} onClick={() => setViewing(true)}>{vi ? 'Xem toàn bộ tài liệu' : 'View whole document'}</button></div>
        <div className="nc-nen">{!current ? <article className="nc-giay nc-giay-rong">{vi ? 'Chưa có câu nào bị gắn cờ trong lượt này.' : 'No sentence was flagged in this round.'}</article> : preview === undefined ? <p className="nc-cho">{vi ? 'Đang đọc tài liệu…' : 'Reading the document…'}</p> : <>
          {preview === null && <p className="nc-cho">{vi ? 'Không còn đọc được tệp gốc, chỉ hiện các câu bị gắn cờ.' : 'The original file is no longer readable; only the flagged sentences are shown.'}</p>}
          {preview?.data ? <PdfPages key={current.file} data={preview.data} needles={current.needles} locale={locale} excerpt /> : <Paper ext={preview?.ext ?? ''} blocks={excerpt(blocks, current.needles)} needles={current.needles} locale={locale} />}</>}</div>
        <div className="nc-chan"><span>{vi ? 'Kết luận' : 'Verdict'}: <b>{!current ? '-' : current.verdict === 'block' ? (vi ? 'Nguy hiểm' : 'Dangerous') : (vi ? 'Nghi vấn' : 'Suspicious')}</b></span>
          <span>{vi ? 'Phát hiện bởi' : 'Found by'}: <b>{current?.by ?? '-'}</b></span><span>{vi ? 'Luật khớp' : 'Rule'}: <b>{current?.rules ?? '-'}</b></span></div>
      </div>
    </div>
    {viewing && current && <Viewer doc={current} ext={preview?.ext ?? ''} pdf={preview?.data} blocks={blocks} locale={locale} onClose={() => setViewing(false)} />}
  </section>;
}
