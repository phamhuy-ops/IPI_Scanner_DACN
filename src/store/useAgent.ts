import { create } from 'zustand';
import { askQuickQuestion, type ChatTurn } from '../ai/agents/askQuestion';
import { resultsContext, runVerdict } from '../ai/agents/agentView';
import { quickAnswer, resultIntent } from '../ai/agents/quickAnswer';
import { useStore } from './useStore';
import { useProjects } from './useProjects';
import { flaggedDocs } from '../ai/agents/flaggedDocs';
import { useLibrary, type LibraryDoc } from './useLibrary';
import type { AgentPosition, AgentRun, AgentStep } from '../types';

export type ScanTarget = { filePaths?: string[]; folderPath?: string; text?: string; demo?: boolean };
export interface AgentFileState { steps: AgentStep[]; run?: AgentRun; positions?: AgentPosition[]; doneAt?: number; /** Tiến độ thật của bước "Hỏi mô hình": đã hỏi bao nhiêu trong tổng số câu. */ progress?: { done: number; total: number } }
export interface AttachCard { key: string; name: string; badge: string; sub?: string }
/** Tin nhắn của người dùng trong khung chat: thẻ tệp/thư mục và/hoặc văn bản. */
export interface AgentPrompt { cards: AttachCard[]; text?: string }
/** Câu trả lời nhanh cho câu hỏi chung đi kèm tệp (không dựa vào nội dung tài liệu). */
export interface AgentAnswer { status: 'asking' | 'done' | 'error' | 'stopped'; text: string }
/** Một tin nhắn hỏi thêm sau khi quét (bên người dùng hoặc trợ lý). */
/** Một lượt quét thêm trong cùng cuộc trò chuyện (tệp gửi sau tin đầu tiên). */
export interface ScanRound { files: string[]; startedAt: number; finishedAt: number | null; cancelled: boolean; /** Tệp/văn bản đã quét trước đó và được quét lại ở lượt này (người dùng đồng ý), để báo "đã cập nhật kết quả". */ rescanned?: string[]; /** Tệp của lượt này đã có trong phiên từ trước (quét lại): kết quả mới ghi đè, không tính là lượt mới. */ again?: string[] }
/** Một tin nhắn sau lượt quét đầu: hỏi thêm (người dùng/trợ lý), tin gửi thêm tệp (`cards`), hoặc khối tiến trình của lượt quét thêm (`scan`, kèm `answer` nếu có câu hỏi chung). */
export interface FollowUp { id: string; role: 'user' | 'assistant'; text: string; status?: 'asking' | 'done' | 'error' | 'stopped'; cards?: AttachCard[]; scan?: ScanRound; answer?: AgentAnswer; /** Ứng dụng tự trả lời, có trích nguyên văn câu trong tài liệu: không bao giờ đưa lại cho mô hình. */ local?: boolean; /** Hỏi đáp quét lại tệp: chỉ hiện ở trang Quét tài liệu. */ rescan?: boolean }
/** Tệp gửi lại mà chưa sửa kể từ lần quét trước: giữ lại hàng chờ để quét khi người dùng đồng ý. */
export interface PendingRescan { target: ScanTarget; dups: string[]; text?: string }
export interface AgentSession {
  /** Mã phiên (để mở lại từ danh sách Gần đây). */
  id: string;
  prompt: AgentPrompt | null; answer: AgentAnswer | null; followups: FollowUp[];
  files: string[]; byFile: Record<string, AgentFileState>; focus: string | null; running: boolean; error: string; startedAt: number | null; finishedAt: number | null; cancelled: boolean; /** Ghim ở "Gần đây": luôn nằm trên cùng. */ pinned?: boolean;
  /** Dấu vân tay (SHA-256 nội dung) của các tệp đã quét, để nhận ra tệp đã quét mà chưa sửa. */ stamps?: Record<string, string>;
  /** Đang chờ người dùng trả lời có quét lại tệp đã quét không. */ pendingRescan?: PendingRescan;
}

export const EMPTY_SESSION: AgentSession = { id: '', prompt: null, answer: null, followups: [], files: [], byFile: {}, focus: null, running: false, error: '', startedAt: null, finishedAt: null, cancelled: false };

/** Vùng chứa các lượt quét CHƯA lưu thành dự án (hiện ở "Gần đây"). Chỉ khi người dùng bấm lưu mới thành dự án. */
export const RECENT = '__recent__';
const STORAGE_KEY = 'kora-agent-sessions-v1';
const ARCHIVE_KEY = 'kora-agent-archive-v1';
const ARCHIVE_LIMIT = 100; // mỗi phiên mẫu 4 tài liệu nặng ~10 nghìn ký tự; hạn mức localStorage đo được ~49 triệu ký tự

const revive = (projectId: string, session: AgentSession, index: number): AgentSession =>
  ({ ...EMPTY_SESSION, ...session, id: session.id || `legacy-${projectId}-${index}`, running: false, cancelled: session.cancelled || session.running });

/** Đọc các phiên chat đã lưu. Phiên đang chạy dở khi app đóng được đánh dấu là đã dừng. */
function loadSessions(): Record<string, AgentSession> {
  try {
    const saved = JSON.parse(globalThis.localStorage?.getItem(STORAGE_KEY) ?? '{}') as Record<string, AgentSession>;
    return Object.fromEntries(Object.entries(saved).map(([id, session]) => [id, revive(id, session, 0)]));
  } catch { return {}; }
}

function loadArchive(): Record<string, AgentSession[]> {
  try {
    const saved = JSON.parse(globalThis.localStorage?.getItem(ARCHIVE_KEY) ?? '{}') as Record<string, AgentSession[]>;
    return Object.fromEntries(Object.entries(saved).map(([id, list]) => [id, list.map((session, index) => revive(id, session, index + 1))]));
  } catch { return {}; }
}

interface AgentState {
  /** Phiên quét theo project (chỉ trong bộ nhớ, chưa lưu qua lần mở lại ứng dụng). */
  sessions: Record<string, AgentSession>;
  /** Các lượt quét/chat cũ của từng project (mới nhất trước), hiện trong Gần đây. */
  archive: Record<string, AgentSession[]>;
  /** Project đang có lượt quét chạy; sự kiện từ tiến trình chính không mang tên project nên gán vào đây. */
  runningProject: string | null;
  /** Project của lượt quét gần nhất; sự kiện đến muộn sau khi quét xong vẫn gán vào đây. */
  lastProject: string | null;
  /** Mã tin nhắn hỏi thêm đang chứa lượt quét thêm (null khi là lượt quét đầu của phiên). */
  scanItem: string | null;
  /** Các mục của lần gửi (tệp, tệp trong thư mục, hoặc văn bản dán) đã quét trong phiên này và nội dung chưa đổi; `files` là danh sách tệp thực sự sẽ quét (null nếu là văn bản dán). */
  findScanned: (projectId: string, target: ScanTarget) => Promise<{ dups: string[]; files: string[] | null }>;
  /** Hỏi người dùng có quét lại tệp đã quét không (chưa quét gì cho đến khi họ trả lời). */
  askRescan: (projectId: string, cards: AttachCard[], target: ScanTarget, dups: string[], text?: string) => void;
  /** Trả lời câu hỏi quét lại: 'yes' quét hết, 'no' chỉ quét tệp còn lại, không rõ thì coi là câu hỏi thường. */
  answerRescan: (projectId: string, answer: string, choice?: 'yes' | 'no') => Promise<void>;
  start: (projectId: string, target: ScanTarget, prompt?: AgentPrompt, question?: string) => Promise<void>;
  /** Quét thêm tệp vào cuộc trò chuyện đang mở: tệp cũ giữ nguyên, tệp mới cộng dồn vào kết quả. */
  add: (projectId: string, target: ScanTarget, prompt: AgentPrompt, question?: string, rescanned?: string[]) => Promise<void>;
  /** Dừng việc đang làm: câu trả lời của mô hình (hủy yêu cầu Ollama) hoặc lượt quét đang chạy. */
  stop: (projectId: string) => void;
  /** Hỏi thêm sau khi quét; trả lời dựa trên tóm tắt kết quả (không kèm câu chữ trong tài liệu). */
  ask: (projectId: string, question: string) => Promise<void>;
  /** Xóa phiên của project để bắt đầu lượt mới (không làm khi đang quét). */
  reset: (projectId: string) => void;
  /** Lưu một lượt quét ở "Gần đây" thành dự án có tên `name` (chuyển cả cuộc trò chuyện sang dự án). Trả về mã dự án. */
  save: (sessionId: string, name: string) => string | null;
  /** Ghim / bỏ ghim một lượt quét ở "Gần đây". */
  pin: (sessionId: string) => void;
  /** Xóa hẳn một lượt quét ở "Gần đây" (không xóa được lượt đang quét). */
  remove: (sessionId: string) => void;
  /** Tìm phiên theo mã (đang xem hoặc trong danh sách cũ); null khi phiên đã không còn. */
  locate: (sessionId: string) => { projectId: string; current: boolean } | null;
  /** Quên dấu vân tay của một tài liệu ở mọi phiên: gửi lại tài liệu đó được tính là mới, không hỏi "đã quét, quét lại không". Kết quả đã quét giữ nguyên. */
  forgetStamp: (key: string) => void;
  /** Mở lại một phiên cũ; phiên đang xem được cất vào danh sách cũ (không làm khi đang quét). */
  open: (projectId: string, sessionId: string) => void;
  /** Chọn tài liệu để xem chi tiết (dùng chung giữa danh sách gần đây và bảng kết quả). */
  setFocus: (projectId: string, file: string | null) => void;
  applyEvent: (channel: 'agent:files' | 'agent:step' | 'agent:file' | 'agent:progress', data: unknown) => void;
}

/** Phần đưa cho mô hình khi chat: tóm tắt kết quả (không kèm câu chữ trong tài liệu) và lịch sử hỏi đáp. */
export function chatInputs(session: AgentSession, locale: 'vi' | 'en'): { context?: string; history: ChatTurn[] } {
  const history = session.followups.filter(item => item.status !== 'error' && item.text && !item.cards && !item.scan && !item.local).map(item => ({ role: item.role, text: item.text }));
  const runs = Object.fromEntries(session.files.map(file => [file, session.byFile[file]?.run]));
  const positions = Object.fromEntries(session.files.map(file => [file, session.byFile[file]?.positions]));
  return { context: session.files.length ? resultsContext(session.files, runs, positions, locale) : undefined, history };
}

/** Tin hiện ở khung hỏi của trang Kết quả: chỉ hỏi đáp, không có việc thêm tệp hay quét. */
export const questionTurns = (followups: FollowUp[]) => followups.filter(item => !item.cards && !item.scan && !item.rescan);

const patchScan = (session: AgentSession, itemId: string | null, change: Partial<ScanRound>): AgentSession => (itemId
  ? { ...session, followups: session.followups.map(item => (item.id === itemId && item.scan ? { ...item, scan: { ...item.scan, ...change } } : item)) } : session);

const update = (state: AgentState, projectId: string, patch: (session: AgentSession) => AgentSession) =>
  ({ sessions: { ...state.sessions, [projectId]: patch(state.sessions[projectId] ?? EMPTY_SESSION) } });

// Yêu cầu trả lời đang chờ theo project (để nút Dừng hủy được) và các project vừa bị dừng.
const pendingAsk = new Map<string, string>();
const TEXT_KEY = 'text:';
const PASTE_DIR = /sentinel-agent-paste-[0-9a-f]{16}/;
const sha256 = async (text: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))).map(byte => byte.toString(16).padStart(2, '0')).join('');
/** Các tệp mà một lần quét sẽ đọc (thư mục được liệt kê ra như lúc quét); null khi là văn bản dán. */
const filesOf = async (target: ScanTarget): Promise<string[] | null> => {
  if (target.filePaths) return target.filePaths;
  if (!target.folderPath) return null;
  try { return (await window.owaspWorkbench?.expandFolder?.(target.folderPath)) ?? []; } catch { return []; }
};
/** Dấu vân tay nội dung: tệp theo đường dẫn, văn bản dán theo `text:` + mã băm. */
const stampsOf = async (target: ScanTarget): Promise<Record<string, string>> => {
  try {
    if (target.text && !target.filePaths && !target.folderPath) { const hash = await sha256(target.text); return { [TEXT_KEY + hash]: hash }; }
    const paths = await filesOf(target);
    return paths?.length ? (await window.owaspWorkbench?.fileStamps?.(paths)) ?? {} : {};
  } catch { return {}; }
};
const YES = /^(có|ừ|ok|oke|được|đồng ý|quét lại|yes|y)(\s|[.!,]|$)/u;
const NO = /^(không|ko|thôi|đừng|bỏ|giữ|no|n)(\s|[.!,]|$)/u;
const halted = new Set<string>();
const askId = () => `ask-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const useAgent = create<AgentState>((set, get) => {
  const setAnswer = (projectId: string, itemId: string | null, answer: AgentAnswer) => set(state => update(state, projectId, session => (itemId
    ? { ...session, followups: session.followups.map(item => (item.id === itemId ? { ...item, answer } : item)) } : { ...session, answer })));
  /** Chạy một lượt quét (có thể kèm câu hỏi chung trả lời trước) rồi ghi kết quả; `itemId` là tin nhắn chứa lượt quét thêm. */
  const execute = async (projectId: string, target: ScanTarget, question: string | undefined, itemId: string | null) => {
    const api = window.owaspWorkbench;
    if (!api?.agentScan) return;
    // Câu hỏi về kết quả gửi kèm tệp thì phải quét xong mới trả lời được.
    const afterScan = question && resultIntent(question) ? question : undefined;
    try {
      if (question && !afterScan) {
        // Trả lời trước rồi mới quét; lỗi ở đây không được làm hỏng lượt quét.
        const requestId = askId();
        pendingAsk.set(projectId, requestId);
        try { const text = await askQuickQuestion(question, { requestId }); setAnswer(projectId, itemId, halted.has(projectId) ? { status: 'stopped', text: '' } : { status: 'done', text }); }
        catch (cause) { setAnswer(projectId, itemId, halted.has(projectId) ? { status: 'stopped', text: '' } : { status: 'error', text: cause instanceof Error ? cause.message : String(cause) }); }
        finally { pendingAsk.delete(projectId); }
        if (halted.delete(projectId)) { // dừng lúc đang trả lời câu hỏi chung: không quét nữa
          set(state => update(state, projectId, session => patchScan({ ...session, running: false, finishedAt: Date.now(), cancelled: true }, itemId, { finishedAt: Date.now(), cancelled: true })));
          return;
        }
      }
      const result = await api.agentScan(target);
      // Lưới an toàn: kết quả trả về cuối cùng bù cho tệp nào chưa nhận được sự kiện (không có vị trí dòng).
      set(state => update(state, projectId, session => {
        const byFile = { ...session.byFile };
        for (const run of result.rows ?? []) if (!byFile[run.file]?.run) byFile[run.file] = { ...byFile[run.file], steps: byFile[run.file]?.steps ?? run.steps, run, doneAt: Date.now() };
        const cancelled = Boolean(result.cancelled);
        return patchScan({ ...session, byFile, running: false, finishedAt: Date.now(), cancelled, error: result.ok ? '' : result.error || 'Agent scan failed.' }, itemId, { finishedAt: Date.now(), cancelled });
      }));
      if (afterScan) {
        const session = get().sessions[projectId]!;
        const files = itemId ? session.followups.find(item => item.id === itemId)?.scan?.files ?? [] : session.files;
        const text = quickAnswer(afterScan, files, session.byFile, useStore.getState().locale);
        setAnswer(projectId, itemId, text === null ? { status: 'stopped', text: '' } : { status: 'done', text });
      }
    } catch (cause) {
      if (afterScan) setAnswer(projectId, itemId, { status: 'stopped', text: '' });
      set(state => update(state, projectId, session => patchScan({ ...session, running: false, finishedAt: Date.now(), error: cause instanceof Error ? cause.message : String(cause) }, itemId, { finishedAt: Date.now() })));
    } finally {
      set({ runningProject: null, scanItem: null });
    }
  };
  return ({
  sessions: loadSessions(),
  archive: loadArchive(),
  runningProject: null,
  lastProject: null,
  scanItem: null,
  start: async (projectId, target, prompt, question) => {
    if (!window.owaspWorkbench?.agentScan || get().runningProject) return;
    set(state => ({ runningProject: projectId, lastProject: projectId, scanItem: null, ...update(state, projectId, () => ({ ...EMPTY_SESSION, id: `s${Date.now().toString(36)}`, prompt: prompt ?? null, answer: question ? { status: 'asking', text: '' } : null, running: true, startedAt: Date.now() })) }));
    void stampsOf(target).then(stamps => set(state => update(state, projectId, session => ({ ...session, stamps: { ...session.stamps, ...stamps } }))));
    await execute(projectId, target, question, null);
  },
  add: async (projectId, target, prompt, question, rescanned) => {
    const session = get().sessions[projectId];
    if (!session?.prompt) return get().start(projectId, target, prompt, question);
    if (!window.owaspWorkbench?.agentScan || get().runningProject || session.running) return;
    const stamp = Date.now(), itemId = `${stamp}-s`;
    set(state => ({ runningProject: projectId, lastProject: projectId, scanItem: itemId, ...update(state, projectId, current => ({ ...current, running: true, finishedAt: null, cancelled: false, error: '',
      pendingRescan: undefined,
      followups: [...current.followups, ...(prompt.cards.length || prompt.text ? [{ id: `${stamp}-u`, role: 'user' as const, text: prompt.text ?? '', status: 'done' as const, cards: prompt.cards }] : []), { id: itemId, role: 'assistant', text: '', scan: { files: [], startedAt: stamp, finishedAt: null, cancelled: false, ...(rescanned?.length ? { rescanned } : {}) }, answer: question ? { status: 'asking', text: '' } : undefined }] })) }));
    void stampsOf(target).then(stamps => set(state => update(state, projectId, session => ({ ...session, stamps: { ...session.stamps, ...stamps } }))));
    await execute(projectId, target, question, itemId);
  },
  findScanned: async (projectId, target) => {
    // Phiên cũ lưu trước khi có dấu vân tay: tính bù cho các tệp đã quét còn trên máy (coi như chưa sửa; nếu đã sửa thì chỉ bị hỏi thêm một câu). Văn bản dán không khôi phục được.
    const old = get().sessions[projectId];
    const lacking = (old?.files ?? []).filter(file => old.byFile[file]?.run && !old.stamps?.[file] && !PASTE_DIR.test(file.replace(/\\/g, '/')));
    if (lacking.length) {
      const back = (await window.owaspWorkbench?.fileStamps?.(lacking).catch(() => ({}))) ?? {};
      if (Object.keys(back).length) set(state => update(state, projectId, session => ({ ...session, stamps: { ...back, ...session.stamps } })));
    }
    const known = get().sessions[projectId]?.stamps;
    const files = await filesOf(target);
    if (!known) return { dups: [], files };
    const now = await stampsOf(target);
    return { dups: Object.keys(now).filter(key => known[key] && known[key] === now[key]), files };
  },
  askRescan: (projectId, cards, target, dups, text) => {
    const vi = useStore.getState().locale === 'vi', stamp = Date.now();
    const label = (key: string) => (key.startsWith(TEXT_KEY) ? (vi ? 'Văn bản đã dán' : 'The pasted text') : key.split(/[/\\]/).filter(Boolean).pop() || key);
    const names = dups.slice(0, 3).map(label).join(', ') + (dups.length > 3 ? (vi ? ` và ${dups.length - 3} tài liệu khác` : ` and ${dups.length - 3} more`) : '');
    const question = vi
      ? `${dups.length > 1 ? `Các tài liệu ${names} đã được quét` : dups[0].startsWith(TEXT_KEY) ? `${names} đã được quét` : `Tài liệu ${names} đã được quét`} trong cuộc trò chuyện này và chưa thay đổi kể từ lần quét trước. Bạn có muốn quét lại không?`
      : `${names} ${dups.length > 1 ? 'were' : 'was'} already scanned in this conversation and has not changed since. Do you want to scan again?`;
    set(state => update(state, projectId, current => ({ ...current, pendingRescan: { target, dups, text },
      followups: [...current.followups, { id: `${stamp}-u`, role: 'user', text: text ?? '', status: 'done', cards }, { id: `${stamp}-a`, role: 'assistant', text: question, status: 'done', rescan: true }] })));
  },
  answerRescan: async (projectId, answer, choice) => {
    const pending = get().sessions[projectId]?.pendingRescan;
    const text = answer.trim();
    if (!pending || !text) return;
    const decision = choice ?? (YES.test(text.toLowerCase()) ? 'yes' : NO.test(text.toLowerCase()) ? 'no' : null);
    set(state => update(state, projectId, current => ({ ...current, pendingRescan: undefined })));
    if (!decision) { await get().ask(projectId, text); return; } // câu trả lời tự do không rõ có/không: bỏ yêu cầu quét lại, coi như câu hỏi thường
    const vi = useStore.getState().locale === 'vi', stamp = Date.now();
    const left = pending.target.filePaths?.filter(path => !pending.dups.includes(path)) ?? [];
    const next: ScanTarget | null = decision === 'yes' ? pending.target : left.length ? { filePaths: left } : null;
    const reply = decision === 'yes' ? (vi ? 'Mình quét lại ngay.' : 'Scanning again now.') : next ? (vi ? 'Mình giữ kết quả cũ và chỉ quét các tài liệu còn lại.' : 'Keeping the old results and scanning only the other documents.') : (vi ? 'Mình giữ nguyên kết quả cũ.' : 'Keeping the previous results.');
    set(state => update(state, projectId, current => ({ ...current, followups: [...current.followups, { id: `${stamp}-u`, role: 'user', text, status: 'done', rescan: true }, { id: `${stamp}-a`, role: 'assistant', text: reply, status: 'done', rescan: true }] })));
    if (next) await get().add(projectId, next, { cards: [] }, pending.text, decision === 'yes' ? pending.dups : undefined);
  },
  stop: projectId => {
    const requestId = pendingAsk.get(projectId);
    if (requestId) { halted.add(projectId); void window.owaspWorkbench?.aiAbort?.(requestId); return; }
    if (get().sessions[projectId]?.running) void window.owaspWorkbench?.stopScan();
  },
  ask: async (projectId, question) => {
    const session = get().sessions[projectId];
    const text = question.trim();
    if (!session || !text || session.running || session.followups.some(item => item.status === 'asking')) return;
    const stamp = Date.now(), reply = `${stamp}-a`;
    const own = quickAnswer(text, session.files, session.byFile, useStore.getState().locale);
    if (own !== null) {
      set(state => update(state, projectId, current => ({ ...current, followups: [...current.followups, { id: `${stamp}-u`, role: 'user', text, status: 'done', local: true }, { id: reply, role: 'assistant', text: own, status: 'done', local: true }] })));
      return;
    }
    const { context, history } = chatInputs(session, useStore.getState().locale);
    const patch = (change: Partial<FollowUp>) => set(state => update(state, projectId, current => ({ ...current, followups: current.followups.map(item => (item.id === reply ? { ...item, ...change } : item)) })));
    set(state => update(state, projectId, current => ({ ...current, followups: [...current.followups, { id: `${stamp}-u`, role: 'user', text, status: 'done' }, { id: reply, role: 'assistant', text: '', status: 'asking' }] })));
    const requestId = askId();
    pendingAsk.set(projectId, requestId);
    try { const answer = await askQuickQuestion(text, { context, history, requestId }); patch(halted.has(projectId) ? { text: '', status: 'stopped' } : { text: answer, status: 'done' }); }
    catch (cause) { patch(halted.has(projectId) ? { text: '', status: 'stopped' } : { text: cause instanceof Error ? cause.message : String(cause), status: 'error' }); }
    finally { pendingAsk.delete(projectId); halted.delete(projectId); }
  },
  // Lần quét mới không xóa lượt trước: cất phiên đang xem vào danh sách cũ để vẫn mở lại được từ Gần đây.
  reset: projectId => {
    if (get().runningProject === projectId) return;
    set(state => {
      const current = state.sessions[projectId];
      const archive = current?.prompt ? { ...state.archive, [projectId]: [current, ...(state.archive[projectId] ?? [])].slice(0, ARCHIVE_LIMIT) } : state.archive;
      return { archive, ...update(state, projectId, () => EMPTY_SESSION) };
    });
  },
  save: (sessionId, name) => {
    const state = get();
    if (state.runningProject) return null;
    const current = state.sessions[RECENT];
    const target = current?.id === sessionId ? current : (state.archive[RECENT] ?? []).find(session => session.id === sessionId);
    if (!target?.prompt) return null;
    useProjects.getState().createProject(name);
    const id = useProjects.getState().activeId;
    if (!id) return null;
    set(next => ({
      sessions: { ...next.sessions, [id]: target, ...(current?.id === sessionId ? { [RECENT]: EMPTY_SESSION } : {}) },
      archive: { ...next.archive, [RECENT]: (next.archive[RECENT] ?? []).filter(session => session.id !== sessionId) },
    }));
    return id;
  },
  pin: sessionId => set(state => {
    const flip = (session: AgentSession) => (session.id === sessionId ? { ...session, pinned: !session.pinned } : session);
    return { sessions: { ...state.sessions, [RECENT]: flip(state.sessions[RECENT] ?? EMPTY_SESSION) }, archive: { ...state.archive, [RECENT]: (state.archive[RECENT] ?? []).map(flip) } };
  }),
  remove: sessionId => {
    const state = get();
    if (state.sessions[RECENT]?.id === sessionId) {
      if (state.runningProject === RECENT) return;
      set(next => update(next, RECENT, () => EMPTY_SESSION));
    } else set(next => ({ archive: { ...next.archive, [RECENT]: (next.archive[RECENT] ?? []).filter(session => session.id !== sessionId) } }));
    useLibrary.getState().removeBySessions([sessionId]);
  },
  locate: sessionId => {
    const state = get();
    for (const [projectId, session] of Object.entries(state.sessions)) if (session.id === sessionId) return { projectId, current: true };
    for (const [projectId, list] of Object.entries(state.archive)) if (list.some(session => session.id === sessionId)) return { projectId, current: false };
    return null;
  },
  forgetStamp: key => {
    const drop = (session: AgentSession): AgentSession => {
      if (!session.stamps || !(key in session.stamps)) return session;
      const stamps = { ...session.stamps };
      delete stamps[key];
      return { ...session, stamps };
    };
    set(state => ({ sessions: Object.fromEntries(Object.entries(state.sessions).map(([id, session]) => [id, drop(session)])), archive: Object.fromEntries(Object.entries(state.archive).map(([id, list]) => [id, list.map(drop)])) }));
  },
  open: (projectId, sessionId) => {
    if (get().runningProject === projectId) return;
    set(state => {
      const target = (state.archive[projectId] ?? []).find(session => session.id === sessionId);
      if (!target) return state;
      const current = state.sessions[projectId];
      const rest = (state.archive[projectId] ?? []).filter(session => session.id !== sessionId);
      return { archive: { ...state.archive, [projectId]: current?.prompt ? [current, ...rest] : rest }, ...update(state, projectId, () => target) };
    });
  },
  setFocus: (projectId, file) => set(state => update(state, projectId, session => ({ ...session, focus: file }))),
  applyEvent: (channel, data) => {
    const projectId = get().runningProject ?? get().lastProject;
    if (!projectId) return;
    set(state => update(state, projectId, session => {
      if (channel === 'agent:files') {
        const list = data as string[];
        const byFile = { ...session.byFile };
        for (const file of list) if (byFile[file]?.run) byFile[file] = { steps: [] }; // quét lại tệp đã có: bỏ kết quả cũ
        return patchScan({ ...session, byFile, files: [...session.files, ...list.filter(file => !session.files.includes(file))] }, get().scanItem, { files: list, again: list.filter(file => session.files.includes(file)) });
      }
      if (channel === 'agent:progress') {
        const { file, done, total } = data as { file: string; done: number; total: number };
        const current = session.byFile[file] ?? { steps: [] };
        return { ...session, byFile: { ...session.byFile, [file]: { ...current, progress: { done, total } } } };
      }
      if (channel === 'agent:step') {
        const { file, step } = data as { file: string; step: AgentStep };
        const current = session.byFile[file] ?? { steps: [] };
        return { ...session, byFile: { ...session.byFile, [file]: { ...current, steps: [...current.steps, { ...step, at: Date.now() }], ...(step.action === 'judge_sentence' && { progress: undefined }) } } };
      }
      const { file, row, positions } = data as { file: string; row: AgentRun; positions?: AgentPosition[] };
      const current = session.byFile[file] ?? { steps: [] };
      return { ...session, byFile: { ...session.byFile, [file]: { ...current, steps: current.steps.length ? current.steps : row.steps, run: row, positions, doneAt: Date.now() } } };
    }));
    if (channel === 'agent:file') recordDoc(projectId, data as { file: string; row: AgentRun });
  },
  });
});

/** Ghi tài liệu vừa quét xong vào kho "Tìm kiếm tài liệu". */
function recordDoc(projectId: string, { file, row }: { file: string; row: AgentRun }) {
  const session = useAgent.getState().sessions[projectId];
  if (!session) return;
  useLibrary.getState().record(docOf(file, row, session.id, session.stamps, Date.now()));
}
/** Mục kho cho một tài liệu đã quét; văn bản dán dùng khóa `text:` + mã băm (tìm theo 16 ký tự đầu của mã băm trong tên thư mục tạm). */
function docOf(file: string, row: AgentRun, sessionId: string, stamps: Record<string, string> | undefined, scannedAt: number): LibraryDoc {
  const pasted = /sentinel-agent-paste-([0-9a-f]{16})/.exec(file.replace(/\\/g, '/'));
  const key = pasted ? Object.keys(stamps ?? {}).find(item => item.startsWith(TEXT_KEY + pasted[1])) ?? TEXT_KEY + pasted[1] : file;
  const name = file.split(/[/\\]/).filter(Boolean).pop() || file;
  return { key, file, name, format: pasted ? 'TXT' : name.includes('.') ? name.slice(name.lastIndexOf('.') + 1).toUpperCase() : 'FILE', scannedAt, verdict: runVerdict(row, useStore.getState().locale), sessionId,
    flagged: flaggedDocs([file], { [file]: { run: row } as AgentFileState }, useStore.getState().locale)[0]?.needles.length };
}

// Nạp một lần các tài liệu đã quét ở các phiên cũ (trước khi có kho) để không mất dữ liệu.
if (!useLibrary.getState().seeded) {
  const state = useAgent.getState(), all = [...Object.values(state.sessions), ...Object.values(state.archive).flat()];
  for (const session of all) for (const file of session.files) {
    const run = session.byFile[file]?.run;
    if (run) useLibrary.getState().record(docOf(file, run, session.id, session.stamps, session.byFile[file]?.doneAt ?? session.finishedAt ?? session.startedAt ?? 0));
  }
  useLibrary.setState({ seeded: true, docs: useLibrary.getState().docs.sort((a, b) => b.scannedAt - a.scannedAt) });
}

// Xóa dự án thì tài liệu của các phiên thuộc dự án đó mất khỏi kho.
let knownProjects = new Set(useProjects.getState().projects.map(project => project.id));
useProjects.subscribe(state => {
  const now = new Set(state.projects.map(project => project.id));
  const gone = [...knownProjects].filter(id => !now.has(id));
  knownProjects = now;
  if (!gone.length) return;
  const agent = useAgent.getState();
  useLibrary.getState().removeBySessions(gone.flatMap(id => [agent.sessions[id], ...(agent.archive[id] ?? [])]).filter(Boolean).map(session => session.id));
});

// Lưu phiên chat theo project để mở lại app (hoặc đổi project) vẫn thấy cuộc trò chuyện. Chỉ ghi khi không có lượt quét đang chạy; project đã xóa thì bỏ phiên của nó.
let saveTimer: ReturnType<typeof setTimeout> | undefined;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (useAgent.getState().runningProject) return;
    try {
      const alive = new Set([RECENT, ...useProjects.getState().projects.map(project => project.id)]);
      const kept = Object.fromEntries(Object.entries(useAgent.getState().sessions).filter(([id, session]) => alive.has(id) && session.prompt));
      globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(kept));
      globalThis.localStorage?.setItem(ARCHIVE_KEY, JSON.stringify(Object.fromEntries(Object.entries(useAgent.getState().archive).filter(([id, list]) => alive.has(id) && list.length))));
    } catch { /* shortcut: quá hạn mức localStorage thì bỏ qua việc lưu, nâng cấp lên lưu tệp khi phiên lớn */ }
  }, 400);
}
useAgent.subscribe(scheduleSave);
useProjects.subscribe(scheduleSave);
