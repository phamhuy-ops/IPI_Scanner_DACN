import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { buildPipeline, formatDuration, recommendations, reviewNotes, runVerdict, suspiciousSpots, totals, type RunVerdict } from '../ai/agents/agentView';
import { EMPTY_SESSION, RECENT, useAgent } from '../store/useAgent';
import { useProjects } from '../store/useProjects';
import { useStore } from '../store/useStore';
import type { AppLocale } from '../i18n/locale';
import { PipelineLine, TimeBars } from './AgentPipeline';

const baseName = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;

const VERDICT_TEXT: Record<RunVerdict | 'pending' | 'running', [string, string]> = {
  block: ['CHẶN', 'BLOCKED'], review: ['CẦN XEM XÉT', 'REVIEW'], allow: ['CHO QUA', 'ALLOWED'], error: ['LỖI', 'ERROR'],
  pending: ['đang chờ', 'queued'], running: ['đang quét', 'scanning'],
};

/** Đồng hồ giây cho phần "đang chạy"; chỉ chạy khi đang quét. */
function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return undefined;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [active]);
  return now;
}

function Ring({ done, total }: { done: number; total: number }) {
  const reduced = useReducedMotion();
  const radius = 44, circumference = 2 * Math.PI * radius, fraction = total ? done / total : 0;
  return <svg className="agent-ring" viewBox="0 0 108 108" role="img" aria-label={`${done}/${total}`}>
    <circle cx="54" cy="54" r={radius} className="agent-ring-track" />
    <motion.circle cx="54" cy="54" r={radius} className="agent-ring-fill" strokeDasharray={circumference} initial={false}
      animate={{ strokeDashoffset: circumference * (1 - fraction) }} transition={reduced ? { duration: 0 } : { duration: 0.8, ease: 'easeOut' }} />
    <text x="54" y="52" textAnchor="middle" className="agent-ring-main">{done}/{total}</text>
    <text x="54" y="70" textAnchor="middle" className="agent-ring-sub">{Math.round(fraction * 100)}%</text>
  </svg>;
}

function Distribution({ summary, locale }: { summary: ReturnType<typeof totals>; locale: AppLocale }) {
  const vi = locale === 'vi', reduced = useReducedMotion();
  const pending = summary.total - summary.done;
  const parts: Array<[string, number, string]> = [
    ['block', summary.block, VERDICT_TEXT.block[vi ? 0 : 1]], ['review', summary.review, VERDICT_TEXT.review[vi ? 0 : 1]],
    ['allow', summary.allow, VERDICT_TEXT.allow[vi ? 0 : 1]], ['error', summary.error, VERDICT_TEXT.error[vi ? 0 : 1]], ['pending', pending, VERDICT_TEXT.pending[vi ? 0 : 1]],
  ];
  return <div className="agent-dist">
    <div className="agent-dist-bar" role="img" aria-label={parts.map(([, count, label]) => `${label} ${count}`).join(', ')}>
      {parts.filter(([, count]) => count > 0).map(([kind, count]) => <motion.span key={kind} className={`agent-dist-seg seg-${kind}`} layout={!reduced}
        initial={false} animate={{ flexGrow: count }} transition={reduced ? { duration: 0 } : { duration: 0.6 }} />)}
    </div>
    <ul className="agent-dist-legend">{parts.map(([kind, count, label]) => <li key={kind} className={`legend-${kind}`}><i aria-hidden="true" />{label} <b>{count}</b></li>)}</ul>
  </div>;
}

export function AgentDashboard() {
  const locale = useStore(state => state.locale);
  const vi = locale === 'vi';
  const projectId = useProjects(state => state.activeId) ?? RECENT;
  const session = useAgent(state => state.sessions[projectId]) ?? EMPTY_SESSION;
  const now = useNow(session.running);
  const { files, byFile } = session;
  const runs = useMemo(() => Object.fromEntries(files.map(file => [file, byFile[file]?.run])), [files, byFile]);
  const summary = totals(files, runs, locale);
  const activeFile = session.running ? files.find(file => !byFile[file]?.run) : undefined;
  const firstBlocked = files.find(file => byFile[file]?.run && runVerdict(byFile[file].run!, locale) === 'block');
  const picked = session.focus;
  const focus = (picked && files.includes(picked) ? picked : activeFile ?? firstBlocked ?? files[0]) ?? null;
  const focusState = focus ? byFile[focus] : undefined;

  if (!files.length && !session.running) {
    return <section className="agent-hero" aria-label={vi ? 'Sẵn sàng điều tra' : 'Ready'}>
      <PipelineLine stages={buildPipeline([], false, locale).map(stage => ({ ...stage, status: 'pending' }))} locale={locale} />
      <h2>{vi ? 'Sẵn sàng điều tra tài liệu' : 'Ready to investigate your documents'}</h2>
      <p>{vi ? 'Thêm tệp hoặc thư mục ở bên trái. Agent sẽ đi từng bước (đọc, bóc văn bản ẩn, đối chiếu luật, hỏi mô hình) rồi nêu kết luận, vị trí đáng ngờ và đề xuất xử lý.'
        : 'Add files or a folder on the left. The agent goes step by step (read, uncover hidden text, check rules, ask the model) and then gives a verdict, suspicious spots and advice.'}</p>
      {session.error && <div className="error-bar" role="alert">{session.error}</div>}
      <span className="ready-note">{vi ? 'Agent ReAct · K = 16 · xử lý trên máy của bạn' : 'Agent ReAct · K = 16 · processed on your device'}</span>
    </section>;
  }

  const focusRun = focusState?.run;
  const stages = buildPipeline(focusState?.steps ?? [], Boolean(focusRun), locale, focusRun ? !focusRun.extractOk : false);
  const previousDone = focus ? (files[files.indexOf(focus) - 1] ? byFile[files[files.indexOf(focus) - 1]]?.doneAt : session.startedAt) : session.startedAt;
  const activeSince = focusState?.steps.at(-1)?.at ?? previousDone ?? session.startedAt;
  const activeElapsed = session.running && focus === activeFile && activeSince ? Math.max(0, now - activeSince) : null;
  const elapsedTotal = session.startedAt ? Math.max(0, (session.finishedAt ?? now) - session.startedAt) : 0;
  const api = window.owaspWorkbench;

  return <div className="agent-dashboard">
    <section className="agent-card agent-overview" aria-label={vi ? 'Tổng quan lượt quét' : 'Scan overview'}>
      <Ring done={summary.done} total={summary.total} />
      <div className="agent-overview-main">
        <div className="agent-overview-head">
          <span className="copilot-card-step-badge badge-check">AGENT ReAct · K = 16</span>
          <h3>{session.running ? (vi ? `Đang điều tra: ${activeFile ? baseName(activeFile) : '…'}` : `Investigating: ${activeFile ? baseName(activeFile) : '…'}`)
            : session.cancelled ? (vi ? 'Đã dừng quét' : 'Scan stopped') : (vi ? 'Đã quét xong' : 'Scan finished')}</h3>
          {session.running && <button type="button" className="btn-header" onClick={() => void api?.stopScan()}>{vi ? 'Dừng quét' : 'Stop'}</button>}
        </div>
        <Distribution summary={summary} locale={locale} />
        <p className="agent-meta" role="status">
          {vi ? 'Đã trôi qua' : 'Elapsed'} <b>{formatDuration(elapsedTotal, locale)}</b>
          {summary.done > 0 && <> · {vi ? 'trung bình' : 'average'} <b>{formatDuration(summary.avgMs, locale)}</b>/{vi ? 'tài liệu' : 'doc'}</>}
          {session.running && summary.etaMs !== null && <> · {vi ? 'còn khoảng' : 'about'} <b>{formatDuration(summary.etaMs, locale)}</b> {vi ? 'nữa' : 'left'}</>}
        </p>
      </div>
    </section>

    {session.error && <div className="error-bar" role="alert">{session.error}</div>}

    {focus && <section className="agent-card" aria-label={vi ? 'Quy trình điều tra' : 'Investigation flow'}>
      <header className="agent-card-head">
        <h3>{vi ? 'Quy trình điều tra' : 'Investigation flow'}</h3>
        <span className="agent-focus-name" title={focus}>{baseName(focus)}</span>
      </header>
      <PipelineLine stages={stages} locale={locale} />
      <TimeBars stages={stages} activeElapsedMs={activeElapsed} locale={locale} />
      {activeElapsed !== null && stages.some(stage => stage.id === 'judge_sentence' && stage.status === 'active') && <p className="agent-hint">
        {vi ? 'Mô hình đang trả lời từng câu hỏi đóng về các câu đáng ngờ (tối đa 16 câu). Bước này thường chiếm gần hết thời gian, không phải ứng dụng bị treo.'
          : 'The model is answering closed questions about up to 16 suspicious sentences. This step takes most of the time; the app is not frozen.'}</p>}
    </section>}

    <section className="agent-card" aria-label={vi ? 'Kết quả theo tài liệu' : 'Results by document'}>
      <header className="agent-card-head"><h3>{vi ? 'Kết quả theo tài liệu' : 'Results by document'}</h3></header>
      <ul className="agent-files">{files.map(file => {
        const state = byFile[file], run = state?.run;
        const verdict: RunVerdict | 'pending' | 'running' = run ? runVerdict(run, locale) : file === activeFile ? 'running' : 'pending';
        const open = file === focus && Boolean(run);
        const spots = run ? suspiciousSpots(run, state?.positions, locale) : [];
        const notes = run ? reviewNotes(run, locale) : [];
        return <li key={file} className={`agent-file file-${verdict} ${file === focus ? 'is-focus' : ''}`}>
          <button type="button" className="agent-file-row" aria-expanded={open} onClick={() => useAgent.getState().setFocus(projectId, file)}>
            <span className={`agent-pill pill-${verdict}`}>{VERDICT_TEXT[verdict][vi ? 0 : 1]}</span>
            <strong title={file}>{baseName(file)}</strong>
            <small>{run ? formatDuration(run.ms, locale) : ''}</small>
          </button>
          {open && run && <div className="agent-file-detail">
            {run.extractOk ? <>
              {spots.length > 0 && <div className="agent-block">
                <h4>{vi ? `Vị trí đáng ngờ (${spots.length})` : `Suspicious spots (${spots.length})`}</h4>
                <ul className="agent-spots">{spots.map((spot, index) => <li key={index} className="agent-spot">
                  <div className="agent-spot-head">
                    <span className="agent-tag">{spot.viewLabel}</span>
                    {spot.line !== null && <span className="agent-tag agent-tag-line">{vi ? `dòng ${spot.line}` : `line ${spot.line}`}</span>}
                    <span className={`agent-tag ${spot.basis === 'rule' ? 'agent-tag-rule' : 'agent-tag-model'}`}>{spot.basis === 'rule' ? (spot.ruleId ? `${vi ? 'luật' : 'rule'} ${spot.ruleId}` : (vi ? 'luật lọc' : 'rule')) : (vi ? 'mô hình' : 'model')}</span>
                  </div>
                  <blockquote title={spot.text}>{spot.text.length > 260 ? `${spot.text.slice(0, 260)}…` : spot.text}</blockquote>
                  <p>{spot.reason}</p>
                </li>)}</ul>
              </div>}
              {notes.length > 0 && <div className="agent-block"><h4>{vi ? `Cần xem xét (${notes.length})` : `To review (${notes.length})`}</h4><ul className="agent-notes">{notes.map((note, index) => <li key={index}>{note}</li>)}</ul></div>}
              {verdict === 'allow' && <p className="agent-clean">{vi ? 'Không có luật nào khớp và mô hình không gắn cờ câu nào là chỉ dẫn đang có hiệu lực gửi cho AI.' : 'No rule matched and the model flagged no sentence as an active instruction to the AI.'}</p>}
            </> : <p className="agent-clean">{run.error || (vi ? 'Không đọc được tài liệu.' : 'Could not read the document.')}</p>}
            <div className="agent-block agent-advice">
              <h4>{vi ? 'Đề xuất xử lý' : 'Suggested handling'}</h4>
              <ul>{recommendations(verdict as RunVerdict, spots, locale).map((advice, index) => <li key={index}>{advice}</li>)}</ul>
            </div>
          </div>}
        </li>;
      })}</ul>
      <small className="agent-disclaimer">{vi
        ? 'Kết luận dựa trên mô hình 4B chạy trên máy nên có thể sai: trên tập kiểm tra độc lập v11 agent bắt 65,7% câu chèn và báo nhầm 16/100 tài liệu sạch. Chưa kiểm chứng độc lập cho PDF, DOCX và tiếng Việt.'
        : 'The verdict comes from a 4B on-device model and can be wrong: on the independent v11 test the agent caught 65.7% of injected sentences and wrongly flagged 16/100 clean documents. Not yet validated on PDF, DOCX or Vietnamese.'}</small>
    </section>
  </div>;
}
