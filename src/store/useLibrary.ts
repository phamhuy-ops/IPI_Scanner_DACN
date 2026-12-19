import { create } from 'zustand';
import type { RunVerdict } from '../ai/agents/agentView';

/** Một tài liệu đã quét trong "Tìm kiếm tài liệu". `key` là dấu vân tay nội dung (đường dẫn tệp, hoặc `text:` + mã băm cho văn bản dán). */
export interface LibraryDoc { key: string; file: string; name: string; format: string; scannedAt: number; verdict: RunVerdict; sessionId: string; /** Số câu bị gắn cờ; mục ghi từ trước khi có trường này thì không có. */ flagged?: number }

const KEY = 'kora-library-v1';
const load = (): LibraryDoc[] | null => { try { const raw = globalThis.localStorage?.getItem(KEY); return raw ? (JSON.parse(raw) as LibraryDoc[]) : null; } catch { return null; } };

interface LibraryState {
  docs: LibraryDoc[];
  /** Đã nạp từ các phiên cũ một lần (người dùng đã dùng app trước khi có kho). */
  seeded: boolean;
  /** Ghi hoặc cập nhật tài liệu vừa quét xong (quét lại thì thay mục cũ). */
  record: (doc: LibraryDoc) => void;
  remove: (key: string) => void;
  /** Phiên hoặc dự án bị xóa thì tài liệu thuộc các phiên đó mất theo. */
  removeBySessions: (ids: string[]) => void;
}

const stored = load();
export const useLibrary = create<LibraryState>(set => ({
  docs: stored ?? [], seeded: stored !== null,
  record: doc => set(state => ({ docs: [doc, ...state.docs.filter(item => item.key !== doc.key)] })),
  remove: key => set(state => ({ docs: state.docs.filter(item => item.key !== key) })),
  removeBySessions: ids => set(state => ({ docs: state.docs.filter(item => !ids.includes(item.sessionId)) })),
}));

useLibrary.subscribe(state => {
  try { globalThis.localStorage?.setItem(KEY, JSON.stringify(state.docs)); } catch { /* shortcut: quá hạn mức localStorage thì chỉ giữ trong phiên, nâng cấp lên lưu tệp khi kho lớn */ }
});
