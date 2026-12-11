import { create } from 'zustand';
import type { RunVerdict } from '../ai/agents/agentView';

/** Tìm theo tên và lọc theo kết luận ở tab Kết quả quét; `focus` để nút ở thanh bên đưa con trỏ tới đúng ô sau khi chuyển tab. */
interface ResultsFilterState {
  query: string;
  verdicts: RunVerdict[];
  focus: 'search' | 'filter' | null;
  setQuery: (query: string) => void;
  toggleVerdict: (verdict: RunVerdict) => void;
  clear: () => void;
  requestFocus: (focus: 'search' | 'filter' | null) => void;
}

export const useResultsFilter = create<ResultsFilterState>(set => ({
  query: '', verdicts: [], focus: null,
  setQuery: query => set({ query }),
  toggleVerdict: verdict => set(state => ({ verdicts: state.verdicts.includes(verdict) ? state.verdicts.filter(item => item !== verdict) : [...state.verdicts, verdict] })),
  clear: () => set({ query: '', verdicts: [] }),
  requestFocus: focus => set({ focus }),
}));
