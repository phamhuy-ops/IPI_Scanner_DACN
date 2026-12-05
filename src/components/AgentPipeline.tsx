import { motion, useReducedMotion } from 'motion/react';
import type { AppLocale } from '../i18n/locale';
import { formatDuration, formatStep, type PipelineStage } from '../ai/agents/agentView';

const NODE_ICON: Record<PipelineStage['status'], string> = { done: '✓', active: '', skipped: '–', error: '✕', pending: '' };

/** Đường quy trình điều tra: mỗi nút là một công cụ của agent; đường nối chạy dần khi bước hoàn tất. */
export function PipelineLine({ stages, locale }: { stages: PipelineStage[]; locale: AppLocale }) {
  const vi = locale === 'vi';
  const reduced = useReducedMotion();
  return <ol className="agent-line" aria-label={vi ? 'Các bước điều tra' : 'Investigation steps'}>
    {stages.map((stage, index) => <li key={stage.id} className={`agent-node agent-node-${stage.status}`} aria-current={stage.status === 'active' ? 'step' : undefined}>
      {index > 0 && <span className="agent-link" aria-hidden="true">
        <motion.span className="agent-link-fill" initial={false} animate={{ scaleX: stage.status === 'pending' ? 0 : 1 }} transition={reduced ? { duration: 0 } : { duration: 0.6, ease: 'easeOut' }} />
      </span>}
      <span className="agent-dot" aria-hidden="true">{stage.status === 'active' && !reduced && <span className="agent-pulse" />}{NODE_ICON[stage.status] || index + 1}</span>
      <span className="agent-node-label">{stage.label}</span>
      <small className="agent-node-meta">{stage.status === 'done' && stage.ms !== undefined ? formatStep(stage.ms, locale)
        : stage.status === 'skipped' ? (vi ? 'bỏ qua' : 'skipped')
          : stage.status === 'error' ? (vi ? 'lỗi' : 'failed')
            : stage.status === 'active' ? (vi ? 'đang chạy' : 'running')
              : stage.optional ? (vi ? 'tùy tài liệu' : 'if present') : ''}</small>
    </li>)}
  </ol>;
}

/** Biểu đồ thời gian từng bước: thanh dài tỷ lệ theo thời gian; bước đang chạy có đồng hồ sống. */
export function TimeBars({ stages, activeElapsedMs, locale }: { stages: PipelineStage[]; activeElapsedMs: number | null; locale: AppLocale }) {
  const vi = locale === 'vi';
  const reduced = useReducedMotion();
  const rows = stages.filter(stage => stage.status === 'done' && stage.ms !== undefined);
  const active = stages.find(stage => stage.status === 'active' && stage.id !== 'read');
  const max = Math.max(1, ...rows.map(stage => stage.ms ?? 0), activeElapsedMs ?? 0);
  if (!rows.length && !active) return null;
  return <div className="agent-bars" role="img" aria-label={vi ? 'Thời gian từng bước' : 'Time per step'}>
    <h4>{vi ? 'Thời gian từng bước' : 'Time per step'}</h4>
    {rows.map(stage => <div key={stage.id} className="agent-bar-row">
      <span>{stage.label}</span>
      <span className="agent-bar-track"><motion.span className="agent-bar-fill" initial={{ width: 0 }} animate={{ width: `${Math.max(2, ((stage.ms ?? 0) / max) * 100)}%` }} transition={reduced ? { duration: 0 } : { duration: 0.7, ease: 'easeOut' }} /></span>
      <b>{formatStep(stage.ms ?? 0, locale)}</b>
    </div>)}
    {active && activeElapsedMs !== null && <div className="agent-bar-row agent-bar-live">
      <span>{active.label}</span>
      <span className="agent-bar-track"><span className="agent-bar-fill agent-bar-shimmer" style={{ width: `${Math.max(4, Math.min(100, (activeElapsedMs / max) * 100))}%` }} /></span>
      <b>{formatDuration(activeElapsedMs, locale)}</b>
    </div>}
  </div>;
}
