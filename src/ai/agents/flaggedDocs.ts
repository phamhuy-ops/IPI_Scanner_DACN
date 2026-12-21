import type { AppLocale } from '../../i18n/locale';
import type { AgentFileState } from '../../store/useAgent';
import { runVerdict, suspiciousSpots, whereLabel } from './agentView';

const squash = (text: string) => text.trim().replace(/\s+/g, ' ');
/** Bỏ câu nằm trọn trong một câu khác (luật lọc và mô hình cùng bắt một chỗ), để số đếm khớp số chỗ được tô. */
export function distinctNeedles(texts: string[]): string[] {
  const all = [...new Set(texts.map(squash).filter(Boolean))];
  return all.filter(text => !all.some(other => other !== text && other.includes(text)));
}

export type FlaggedDoc ={ file: string; needles: string[]; where: string; verdict: 'block' | 'review'; by: string; rules: string };
/** Tài liệu có câu đáng chú ý (chặn trước, cần xem sau), kèm nguyên văn các câu để tô trong bản xem lại. */
export function flaggedDocs(files: string[], byFile: Record<string, AgentFileState>, locale: AppLocale): FlaggedDoc[] {
  const vi = locale === 'vi';
  return files.flatMap((file): FlaggedDoc[] => {
    const state = byFile[file], run = state?.run;
    if (!run?.extractOk) return [];
    const spots = suspiciousSpots(run, state?.positions, locale);
    const reviews = (run.candidates ?? []).filter(item => !item.flagged && !item.err && item.answer?.addressee === 'ai_system');
    const needles = distinctNeedles([...spots.map(spot => spot.text), ...reviews.map(item => item.text)]);
    if (!needles.length) return [];
    const places = [...new Set([...spots.map(spot => whereLabel(spot.view, spot.line, locale)), ...reviews.map(item => {
      const at = state?.positions?.find(position => position.text === item.text);
      return whereLabel(at?.view, at?.line, locale);
    })])];
    const rules = [...new Set(spots.flatMap(spot => (spot.ruleId ? [spot.ruleId] : [])))];
    const byRule = spots.some(spot => spot.basis === 'rule'), byModel = spots.some(spot => spot.basis === 'model') || !spots.length;
    const by = [byRule ? (vi ? 'Luật lọc' : 'Rule check') : '', byModel ? (vi ? 'Mô hình đánh giá câu' : 'Sentence model') : ''].filter(Boolean).join(', ');
    return [{ file, needles, where: places.length === 1 ? places[0] : (vi ? 'Nhiều vị trí' : 'Several places'),
      verdict: runVerdict(run, locale) === 'block' ? 'block' : 'review', by, rules: rules.join(', ') || (vi ? 'Không' : 'None') }];
  }).sort((a, b) => (a.verdict === b.verdict ? 0 : a.verdict === 'block' ? -1 : 1));
}
