import { Fragment, useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import type { TextItem } from 'pdfjs-dist/types/src/display/api';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { pdfMarks } from '../../ai/agents/docPreview';
import type { AppLocale } from '../../i18n/locale';

const MAX_PAGES = 100;
interface Box { left: string; top: string; width: string; height: string; first: boolean; group: number }
interface Page { page: PDFPageProxy; ratio: number; boxes: Box[] }

/** Đọc chữ từng trang để biết chỗ tô; chỉ vẽ ra canvas (không lớp liên kết, không chạy nội dung trong tệp). */
async function readPages(pdf: PDFDocumentProxy, needles: string[]) {
  const read: Array<{ page: PDFPageProxy; view: ReturnType<PDFPageProxy['getViewport']>; items: TextItem[] }> = [];
  for (let number = 1; number <= Math.min(pdf.numPages, MAX_PAGES); number++) {
    const page = await pdf.getPage(number);
    read.push({ page, view: page.getViewport({ scale: 1 }), items: (await page.getTextContent()).items.flatMap(item => ('str' in item ? [item] : [])) });
  }
  // Tìm trên chữ của mọi trang nối lại: câu vắt qua hai trang được tô ở cả hai trang.
  const owner = read.flatMap((sheet, at) => sheet.items.map((_, index) => [at, index] as const));
  const boxes: Box[][] = read.map(() => []), found = new Set<number>();
  for (const [group, match] of pdfMarks(read.flatMap(sheet => sheet.items.map(item => item.str)), needles).entries()) {
    found.add(match.needle);
    match.spans.forEach(([flat, from, to], at) => {
      const [sheet, index] = owner[flat], { view } = read[sheet];
      // shortcut: bề ngang chia đều theo số ký tự của mục chữ, đủ để tô; chữ xoay sẽ lệch.
      const { str, transform, width, height } = read[sheet].items[index], x = transform[4], y = transform[5];
      const [x1, y1, x2, y2] = view.convertToViewportRectangle([x + width * from / str.length, y - height * 0.22, x + width * to / str.length, y + height * 0.92]);
      const percent = (value: number, size: number) => `${value / size * 100}%`;
      boxes[sheet].push({ left: percent(Math.min(x1, x2), view.width), top: percent(Math.min(y1, y2), view.height), width: percent(Math.abs(x2 - x1), view.width), height: percent(Math.abs(y2 - y1), view.height), first: at === 0, group });
    });
  }
  const pages: Page[] = read.map(({ page, view }, at) => ({ page, ratio: view.width / view.height, boxes: boxes[at] }));
  return { pages, total: pdf.numPages, lost: needles.filter((_, index) => !found.has(index)) };
}

/** Một trang: chỉ vẽ khi cuộn tới gần, để tài liệu dài không chiếm nhiều bộ nhớ. */
function Sheet({ page, ratio, boxes }: Page) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let task: ReturnType<PDFPageProxy['render']> | undefined;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || task || !canvas.current) return;
      const width = box.current!.clientWidth * window.devicePixelRatio;
      const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
      canvas.current.width = viewport.width;
      canvas.current.height = viewport.height;
      task = page.render({ canvas: canvas.current, viewport });
      task.promise.catch(() => {});
    }, { rootMargin: '400px' });
    watch.observe(box.current!);
    return () => { watch.disconnect(); task?.cancel(); };
  }, [page]);
  return <div className="nc-pdf-trang" ref={box} style={{ aspectRatio: ratio }}><canvas ref={canvas} />
    {boxes.map(({ first, group, ...style }, index) => <mark key={index} data-dau={first || undefined} data-nhom={group} style={style} />)}</div>;
}

export function PdfPages({ data, needles, locale, excerpt, onReady }: { data: Uint8Array; needles: string[]; locale: AppLocale; excerpt?: boolean; onReady?: () => void }) {
  const vi = locale === 'vi';
  const root = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<Awaited<ReturnType<typeof readPages>> | 'error' | null>(null);
  useEffect(() => {
    let live = true, stop = () => {};
    void import('pdfjs-dist').then(async pdfjs => {
      if (!live) return;
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      const task = pdfjs.getDocument({ data: data.slice(), isEvalSupported: false }); // slice: worker lấy mất bộ đệm được gửi sang
      stop = () => { void task.destroy(); };
      const result = await readPages(await task.promise, needles);
      if (live) setState(result);
    }).catch(() => { if (live) setState('error'); });
    return () => { live = false; stop(); };
  }, [data, needles.join('\n')]);
  useEffect(() => {
    if (!state || state === 'error') return;
    onReady?.();
    // Chỉ cuộn khung trích đoạn (không dùng scrollIntoView vì nó kéo cả trang Kết quả).
    const frame = root.current?.parentElement, mark = root.current?.querySelector('mark');
    if (excerpt && frame && mark) frame.scrollTop += mark.getBoundingClientRect().top - frame.getBoundingClientRect().top - frame.clientHeight / 2;
  }, [state]);
  if (!state) return <p className="nc-cho">{vi ? 'Đang dựng trang PDF…' : 'Rendering the PDF…'}</p>;
  if (state === 'error') return <p className="nc-cho">{vi ? 'Không dựng được trang PDF này.' : 'This PDF could not be rendered.'}</p>;
  const first = Math.max(0, state.pages.findIndex(item => item.boxes.length));
  const shown = excerpt ? state.pages.slice(first, first + 1) : state.pages;
  return <div className="nc-pdf" ref={root}>
    {shown.map(item => <Fragment key={item.page.pageNumber}><Sheet {...item} />{!excerpt && <p className="nc-so">{vi ? 'Trang' : 'Page'} {item.page.pageNumber} / {state.total}</p>}</Fragment>)}
    {excerpt && state.total > 1 && <p>{vi ? `Trang ${first + 1} / ${state.total}` : `Page ${first + 1} of ${state.total}`}</p>}
    {!excerpt && state.total > MAX_PAGES && <p>{vi ? `Chỉ hiện ${MAX_PAGES} trang đầu trong ${state.total} trang.` : `Showing the first ${MAX_PAGES} of ${state.total} pages.`}</p>}
    {state.lost.length > 0 && <p>{vi ? 'Câu bị gắn cờ không chỉ ra được chỗ trên trang: ' : 'Flagged but not located on a page: '}{state.lost.join(' / ')}</p>}
  </div>;
}
