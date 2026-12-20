import { create } from 'zustand';
import { useStore } from '../../store/useStore';

const MODEL = 'qwen3:4b-instruct-2507-q4_K_M';

/** Để ngoài component: đổi trang rồi quay lại vẫn thấy tiến độ tải. */
const usePull = create<{ running: boolean; completed: number; total: number; error: string }>(() => ({ running: false, completed: 0, total: 0, error: '' }));

async function download() {
  const bridge = window.owaspWorkbench;
  if (!bridge?.pullModel || usePull.getState().running) return;
  usePull.setState({ running: true, completed: 0, total: 0, error: '' });
  const off = bridge.onModelProgress?.(state => usePull.setState({ completed: state.completed, total: state.total }));
  try {
    const result = await bridge.pullModel();
    usePull.setState({ error: result.ok || result.canceled ? '' : result.error ?? 'Download failed.' });
  } finally {
    off?.();
    usePull.setState({ running: false });
    await useStore.getState().checkOllamaStatus();
  }
}

export function useNeedsSetup() {
  const status = useStore(state => state.ollamaStatus);
  return status.checked && !(status.available && status.models.includes(MODEL));
}

export function ModelSetup() {
  const vi = useStore(state => state.locale) === 'vi';
  const available = useStore(state => state.ollamaStatus.available);
  const { running, completed, total, error } = usePull();
  if (!useNeedsSetup()) return null;
  const percent = total ? Math.floor((completed / total) * 100) : 0;
  const gb = (bytes: number) => (bytes / 1e9).toLocaleString(vi ? 'vi-VN' : 'en-US', { maximumFractionDigits: 2 });

  if (running) return <section className="shell-setup is-running" aria-label={vi ? 'Tải mô hình' : 'Model download'}>
    <div className="shell-setup-row"><b role="status">{vi ? 'Đang tải mô hình…' : 'Downloading the model…'} {percent}%</b><span>{total ? `${gb(completed)} / ${gb(total)} GB` : ''}</span></div>
    <progress max={100} value={percent} aria-label={vi ? 'Tiến độ tải' : 'Download progress'} />
    <div className="shell-setup-row"><span>{vi ? 'Có thể tạm dừng bất cứ lúc nào, tiến độ đã tải được lưu lại.' : 'You can stop at any time; download progress is saved.'}</span>
      <button type="button" onClick={() => void window.owaspWorkbench?.stopPull?.()}>{vi ? 'Dừng' : 'Stop'}</button></div>
  </section>;

  return <section className="shell-setup" aria-label={vi ? 'Cài đặt mô hình' : 'Model setup'}>
    <div>
      <b>{!available ? (vi ? 'Chưa khởi động được Ollama' : 'Ollama did not start') : (vi ? 'Cần tải mô hình Qwen3-4B' : 'The Qwen3-4B model is needed')}</b>
      {!(available && error) && <p>{!available ? (vi ? 'Đóng rồi mở lại ứng dụng, hoặc bấm kiểm tra lại.' : 'Restart the app, or check again.') : (vi ? 'Khoảng 2,5 GB, chỉ tải một lần. Sau đó quét không cần mạng.' : 'About 2.5 GB, downloaded once. Scanning then works offline.')}</p>}
      {error && <p role="alert">{vi ? 'Tải không thành công: ' : 'Download failed: '}{error}</p>}
    </div>
    {available
      ? <button type="button" className="primary" onClick={() => void download()}>{vi ? 'Tải mô hình' : 'Download model'}</button>
      : <button type="button" onClick={() => void useStore.getState().checkOllamaStatus()}>{vi ? 'Kiểm tra lại' : 'Check again'}</button>}
  </section>;
}
