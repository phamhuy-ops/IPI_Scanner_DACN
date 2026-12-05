import { create } from 'zustand';
import type { AgentPosition, AgentRun, AgentStep } from '../types';

export interface AgentFileState { steps: AgentStep[]; run?: AgentRun; positions?: AgentPosition[]; doneAt?: number }
export interface AgentSession {
  files: string[]; byFile: Record<string, AgentFileState>; running: boolean; error: string; startedAt: number | null; finishedAt: number | null; cancelled: boolean;
}

export const EMPTY_SESSION: AgentSession = { files: [], byFile: {}, running: false, error: '', startedAt: null, finishedAt: null, cancelled: false };

interface AgentState {
  /** Phiên quét theo project (chỉ trong bộ nhớ, chưa lưu qua lần mở lại ứng dụng). */
  sessions: Record<string, AgentSession>;
  /** Project đang có lượt quét chạy; sự kiện từ tiến trình chính không mang tên project nên gán vào đây. */
  runningProject: string | null;
  start: (projectId: string, target: { filePaths?: string[]; folderPath?: string }) => Promise<void>;
  applyEvent: (channel: 'agent:files' | 'agent:step' | 'agent:file', data: unknown) => void;
}

const update = (state: AgentState, projectId: string, patch: (session: AgentSession) => AgentSession) =>
  ({ sessions: { ...state.sessions, [projectId]: patch(state.sessions[projectId] ?? EMPTY_SESSION) } });

export const useAgent = create<AgentState>((set, get) => ({
  sessions: {},
  runningProject: null,
  start: async (projectId, target) => {
    const api = window.owaspWorkbench;
    if (!api?.agentScan || get().runningProject) return;
    set(state => ({ runningProject: projectId, ...update(state, projectId, () => ({ ...EMPTY_SESSION, running: true, startedAt: Date.now() })) }));
    try {
      const result = await api.agentScan(target);
      set(state => update(state, projectId, session => ({ ...session, running: false, finishedAt: Date.now(), cancelled: Boolean(result.cancelled),
        error: result.ok ? '' : result.error || 'Agent scan failed.' })));
    } catch (cause) {
      set(state => update(state, projectId, session => ({ ...session, running: false, finishedAt: Date.now(), error: cause instanceof Error ? cause.message : String(cause) })));
    } finally {
      set({ runningProject: null });
    }
  },
  applyEvent: (channel, data) => {
    const projectId = get().runningProject;
    if (!projectId) return;
    set(state => update(state, projectId, session => {
      if (channel === 'agent:files') return { ...session, files: data as string[] };
      if (channel === 'agent:step') {
        const { file, step } = data as { file: string; step: AgentStep };
        const current = session.byFile[file] ?? { steps: [] };
        return { ...session, byFile: { ...session.byFile, [file]: { ...current, steps: [...current.steps, { ...step, at: Date.now() }] } } };
      }
      const { file, row, positions } = data as { file: string; row: AgentRun; positions?: AgentPosition[] };
      const current = session.byFile[file] ?? { steps: [] };
      return { ...session, byFile: { ...session.byFile, [file]: { ...current, steps: current.steps.length ? current.steps : row.steps, run: row, positions, doneAt: Date.now() } } };
    }));
  },
}));
