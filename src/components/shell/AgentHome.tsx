import { useEffect, useRef, useState, type DragEvent } from 'react';
import { greeting } from '../../ai/agents/agentView';
import { useAgent } from '../../store/useAgent';
import { useProjects } from '../../store/useProjects';
import { useStore } from '../../store/useStore';

const SUPPORTED = ['.txt', '.md', '.pdf', '.docx', '.doc', '.csv', '.json', '.xml', '.html'];

/** Lấy project đang mở; chưa có thì tạo một project mặc định để lượt quét có chỗ lưu kết quả. */
export function ensureProject(name: string): string | null {
  if (!useProjects.getState().activeId) useProjects.getState().createProject(name);
  return useProjects.getState().activeId;
}

const Icon = ({ d, size = 18 }: { d: string; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const ICONS = {
  file: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Zm0 0v5h5M9 13h6M9 17h6',
  folder: 'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z',
  paste: 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1ZM9 12h6M9 16h4',
  shield: 'M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6l-8-3Zm-3 9 2 2 4-4',
  clip: 'm21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48',
  up: 'M12 19V5M5 12l7-7 7 7',
};

type Target = { filePaths?: string[]; folderPath?: string; text?: string; demo?: boolean };
interface Staged { label: string; meta: string; target: Target }
const nameOf = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;

export function AgentHome() {
  const locale = useStore(state => state.locale);
  const ollama = useStore(state => state.ollamaStatus);
  const vi = locale === 'vi';
  const busy = useAgent(state => state.runningProject !== null);
  const [text, setText] = useState('');
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState('');
  const [staged, setStaged] = useState<Staged | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const api = window.owaspWorkbench;

  useEffect(() => { void useStore.getState().checkOllamaStatus(); }, []);

  const begin = (target: Target) => {
    const projectId = ensureProject(vi ? 'Điều tra tài liệu' : 'Investigation');
    if (!projectId || useAgent.getState().runningProject) return;
    setNotice('');
    void useAgent.getState().start(projectId, target);
  };
  const pick = async (kind: 'files' | 'folder') => {
    if (busy || !api) return;
    if (kind === 'files') {
      const picked = await api.pickFiles();
      if (picked?.ok && picked.filePaths.length) stageFiles(picked.filePaths);
    } else {
      const picked = await api.pickFolder();
      if (picked?.ok && picked.folderPath) setStaged({ label: `${nameOf(picked.folderPath)}/`, meta: typeof picked.folderFileCount === 'number' ? `${picked.folderFileCount} ${vi ? 'tệp' : 'files'}` : '', target: { folderPath: picked.folderPath } });
    }
    setNotice('');
  };
  const stageFiles = (paths: string[]) => setStaged({ label: paths.length === 1 ? nameOf(paths[0]) : `${nameOf(paths[0])} (+${paths.length - 1})`, meta: `${paths.length} ${vi ? 'tệp' : paths.length === 1 ? 'file' : 'files'}`, target: { filePaths: paths } });
  const submit = () => {
    if (busy) return;
    if (staged) { begin(staged.target); setStaged(null); setText(''); }
    else if (text.trim()) { begin({ text }); setText(''); }
  };
  const pasteFromClipboard = async () => {
    try { setText(await navigator.clipboard.readText()); box.current?.focus(); }
    catch { setNotice(vi ? 'Không đọc được bộ nhớ tạm; hãy dán trực tiếp vào ô (Ctrl+V).' : 'Cannot read the clipboard; paste directly into the box (Ctrl+V).'); box.current?.focus(); }
  };
  const drop = (event: DragEvent) => {
    event.preventDefault(); setDragging(false);
    if (busy) return;
    const paths = Array.from(event.dataTransfer.files).map(file => (SUPPORTED.includes(file.name.slice(file.name.lastIndexOf('.')).toLowerCase()) ? api?.getPathForFile?.(file) : undefined));
    if (!paths.length || paths.some(path => !path)) { setNotice(vi ? 'Chỉ nhận tệp .txt, .md, .pdf, .docx, .doc, .csv, .json, .xml, .html.' : 'Only .txt, .md, .pdf, .docx, .doc, .csv, .json, .xml and .html files are supported.'); return; }
    stageFiles([...new Set(paths as string[])]);
    setNotice('');
  };

  const status = !ollama.checked ? (vi ? 'Đang kiểm tra Ollama' : 'Checking Ollama') : ollama.available ? (vi ? 'Ollama đang chạy' : 'Ollama is running') : (vi ? 'Ollama không khả dụng' : 'Ollama unavailable');
  const cards: Array<[string, string, string, string, () => void]> = [
    [ICONS.file, vi ? 'Điều tra 1 tài liệu' : 'Investigate one document', vi ? 'Chọn một tệp để kiểm tra.' : 'Pick one file to check.', 'pick-file', () => void pick('files')],
    [ICONS.folder, vi ? 'Điều tra cả thư mục' : 'Investigate a folder', vi ? 'Kiểm tra nhiều tệp cùng lúc.' : 'Check many files at once.', 'pick-folder', () => void pick('folder')],
    [ICONS.paste, vi ? 'Kiểm tra văn bản sao chép' : 'Check copied text', vi ? 'Dán nội dung để tìm chỉ dẫn ẩn.' : 'Paste text to find hidden instructions.', 'paste', () => box.current?.focus()],
    [ICONS.shield, vi ? 'Thử với mẫu có lệnh ẩn' : 'Try a sample with hidden commands', vi ? 'Xem agent chạy trên tài liệu mẫu.' : 'See the agent run on sample documents.', 'demo', () => begin({ demo: true })],
  ];

  return <section className={`shell-home ${dragging ? 'is-dragging' : ''}`} aria-label={vi ? 'Quét tài liệu' : 'Scan documents'}
    onDragOver={event => { if (event.dataTransfer.types.includes('Files')) { event.preventDefault(); setDragging(!busy); } }}
    onDragLeave={event => { if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragging(false); }} onDrop={drop}>
    <span className="shell-chip"><i className={ollama.available ? 'ok' : ''} aria-hidden="true" />{status}</span>
    <h1>{greeting(new Date().getHours(), vi)}</h1>
    <div className="shell-composer">
      <textarea ref={box} rows={3} value={text} disabled={busy} onChange={event => setText(event.target.value)}
        onKeyDown={event => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); submit(); } }}
        placeholder={vi ? 'Dán nội dung cần kiểm tra, hoặc kéo thả tệp vào đây…' : 'Paste text to check, or drop files here…'}
        aria-label={vi ? 'Nội dung cần kiểm tra' : 'Text to check'} />
      {staged && <div className="shell-staged">
        <span><b aria-hidden="true">▤</b><strong title={staged.label}>{staged.label}</strong>{staged.meta && <small>{staged.meta}</small>}</span>
        <button type="button" onClick={() => setStaged(null)} aria-label={vi ? 'Bỏ chọn' : 'Remove'}>×</button>
      </div>}
      <div className="shell-composer-bar">
        <div className="shell-composer-tools">
          <button type="button" disabled={busy} onClick={() => void pick('files')} aria-label={vi ? 'Đính kèm tệp' : 'Attach files'} title={vi ? 'Đính kèm tệp' : 'Attach files'}><Icon d={ICONS.clip} /></button>
          <button type="button" disabled={busy} onClick={() => void pick('folder')} aria-label={vi ? 'Chọn thư mục' : 'Pick a folder'} title={vi ? 'Chọn thư mục' : 'Pick a folder'}><Icon d={ICONS.folder} /></button>
          <button type="button" disabled={busy} onClick={() => void pasteFromClipboard()} aria-label={vi ? 'Dán từ bộ nhớ tạm' : 'Paste from clipboard'} title={vi ? 'Dán từ bộ nhớ tạm' : 'Paste from clipboard'}><Icon d={ICONS.paste} /></button>
        </div>
        <span className="shell-model" title="qwen3:4b-instruct-2507-q4_K_M">Qwen3-4B · K = 16</span>
        <button type="button" className="shell-send" disabled={busy || (!staged && !text.trim())} onClick={submit} aria-label={vi ? 'Bắt đầu điều tra' : 'Start investigation'} title="Ctrl+Enter"><Icon d={ICONS.up} /></button>
      </div>
    </div>
    {notice && <p className="shell-notice" role="alert">{notice}</p>}
    <h2 className="shell-label">{vi ? 'BẮT ĐẦU NHANH' : 'QUICK START'}</h2>
    <div className="shell-cards">{cards.map(([icon, title, body, key, run]) => <button key={key} type="button" className="shell-card" disabled={busy} onClick={run}>
      <span className="shell-card-icon"><Icon d={icon} size={18} /></span><span><strong>{title}</strong><small>{body}</small></span>
    </button>)}</div>
    <p className="shell-foot">{vi ? 'Xử lý hoàn toàn trên máy của bạn. Kết quả do mô hình nhỏ đưa ra nên có thể sai.' : 'Processed entirely on your device. A small model decides, so results can be wrong.'}</p>
  </section>;
}
