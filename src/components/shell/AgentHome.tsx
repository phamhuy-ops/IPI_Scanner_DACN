import { useEffect, useRef, useState, type DragEvent } from 'react';
import { greeting } from '../../ai/agents/agentView';
import { Icon, ICONS } from './icons';
import { RECENT, useAgent, type AgentPrompt } from '../../store/useAgent';
import { AttachCards } from './AttachCards';
import { useAutoGrow } from './useAutoGrow';
import { useStaging, type Target } from './useStaging';
import { useProjects } from '../../store/useProjects';
import { useStore } from '../../store/useStore';

/** Vùng lưu lượt quét: dự án đang mở, hoặc "Gần đây" (chưa lưu). Tuyệt đối không tự tạo dự án; người dùng tự lưu sau. */
export function scanScope(): string {
  return useProjects.getState().activeId ?? RECENT;
}

export function AgentHome() {
  const locale = useStore(state => state.locale);
  const ollama = useStore(state => state.ollamaStatus);
  const vi = locale === 'vi';
  const busy = useAgent(state => state.runningProject !== null);
  const [text, setText] = useState('');
  const [dragging, setDragging] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const { staged, setStaged, notice, setNotice, pick, unstage, drop: dropFiles } = useStaging(vi, busy);
  useAutoGrow(box, text);

  useEffect(() => { void useStore.getState().checkOllamaStatus(); }, []);

  const begin = (target: Target, prompt: AgentPrompt, question?: string) => {
    const projectId = scanScope();
    if (useAgent.getState().runningProject) return;
    setNotice('');
    void useAgent.getState().start(projectId, target, prompt, question);
  };
  const submit = () => {
    if (busy) return;
    if (staged) { const question = text.trim(); begin(staged.target, { cards: staged.cards, text: question || undefined }, question || undefined); setStaged(null); setText(''); }
    else if (text.trim()) { begin({ text }, { cards: [], text }); setText(''); }
  };
  const pasteFromClipboard = async () => {
    try { setText(await navigator.clipboard.readText()); box.current?.focus(); }
    catch { setNotice(vi ? 'Không đọc được bộ nhớ tạm; hãy dán trực tiếp vào ô (Ctrl+V).' : 'Cannot read the clipboard; paste directly into the box (Ctrl+V).'); box.current?.focus(); }
  };
  const drop = (event: DragEvent) => { setDragging(false); dropFiles(event); };

  const status = !ollama.checked ? (vi ? 'Đang kiểm tra Ollama' : 'Checking Ollama') : ollama.available ? (vi ? 'Ollama đang chạy' : 'Ollama is running') : (vi ? 'Ollama không khả dụng' : 'Ollama unavailable');
  const cards: Array<[string, string, string, string, () => void]> = [
    [ICONS.file, vi ? 'Điều tra 1 tài liệu' : 'Investigate one document', vi ? 'Chọn một tệp để kiểm tra.' : 'Pick one file to check.', 'pick-file', () => void pick('files')],
    [ICONS.folder, vi ? 'Điều tra cả thư mục' : 'Investigate a folder', vi ? 'Kiểm tra nhiều tệp cùng lúc.' : 'Check many files at once.', 'pick-folder', () => void pick('folder')],
    [ICONS.paste, vi ? 'Kiểm tra văn bản sao chép' : 'Check copied text', vi ? 'Dán nội dung để tìm chỉ dẫn ẩn.' : 'Paste text to find hidden instructions.', 'paste', () => box.current?.focus()],
    [ICONS.shield, vi ? 'Thử với mẫu có lệnh ẩn' : 'Try a sample with hidden commands', vi ? 'Xem agent chạy trên tài liệu mẫu.' : 'See the agent run on sample documents.', 'demo', () => begin({ demo: true }, { cards: [], text: vi ? 'Thử với mẫu có lệnh ẩn' : 'Try a sample with hidden commands' })],
  ];

  return <section className={`shell-home ${dragging ? 'is-dragging' : ''}`} aria-label={vi ? 'Quét tài liệu' : 'Scan documents'}
    onDragOver={event => { if (event.dataTransfer.types.includes('Files')) { event.preventDefault(); setDragging(!busy); } }}
    onDragLeave={event => { if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragging(false); }} onDrop={drop}>
    <span className="shell-chip"><i className={ollama.available ? 'ok' : ''} aria-hidden="true" />{status}</span>
    <h1>{greeting(new Date().getHours(), vi)}</h1>
    <div className="shell-composer">
      {staged && <AttachCards cards={staged.cards} onRemove={unstage} label={vi ? 'Mục đã chọn' : 'Selected items'} removeLabel={name => (vi ? `Bỏ ${name}` : `Remove ${name}`)} />}
      <textarea ref={box} rows={1} value={text} disabled={busy} onChange={event => setText(event.target.value)}
        onKeyDown={event => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); submit(); } }}
        placeholder={vi ? 'Dán nội dung cần kiểm tra, hoặc kéo thả tệp vào đây…' : 'Paste text to check, or drop files here…'}
        aria-label={vi ? 'Nội dung cần kiểm tra' : 'Text to check'} />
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
