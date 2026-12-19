import { useEffect, useRef, useState } from 'react';
import { questionTurns, useAgent, type AgentSession } from '../../store/useAgent';
import type { AppLocale } from '../../i18n/locale';
import { Icon, ICONS } from './icons';

const QUESTIONS: Array<[string, string]> = [['Câu nào bị gắn cờ?', 'Which sentences were flagged?'], ['Vì sao nguy hiểm?', 'Why is it dangerous?'],
  ['Lệnh được giấu ở đâu?', 'Where is the instruction hidden?'], ['Tôi nên xử lý thế nào?', 'What should I do?']];

/** Khung hỏi nhanh: cùng một cuộc trò chuyện với trang Quét tài liệu; mô hình chỉ nhận tóm tắt kết quả, không nhận câu chữ trong tài liệu. */
export function ResultsChat({ projectId, session, locale }: { projectId: string; session: AgentSession; locale: AppLocale }) {
  const vi = locale === 'vi';
  const [draft, setDraft] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const turns = questionTurns(session.followups);
  const busy = session.running || session.followups.some(item => item.status === 'asking');
  const last = turns.at(-1);
  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; }, [turns.length, last?.status]);
  const ask = (question: string) => {
    if (busy || !question.trim()) return false;
    void useAgent.getState().ask(projectId, question);
    return true;
  };
  return <section className="rs-card rs-chat" style={{ gridArea: 'chat' }} aria-label={vi ? 'Hỏi về kết quả' : 'Ask about the results'}>
    <div className="hn-ds" ref={list} aria-live="polite">
      <p className="hn-may">{vi ? 'Bạn muốn hỏi gì về kết quả này?' : 'What would you like to know about these results?'}</p>
      {turns.map(turn => <p key={turn.id} className={turn.role === 'user' ? 'hn-toi' : 'hn-may'}>
        {turn.status === 'asking' ? (vi ? 'Đang trả lời…' : 'Answering…') : turn.status === 'stopped' ? (vi ? 'Đã dừng.' : 'Stopped.') : turn.text}</p>)}
    </div>
    {!turns.length && <div className="hn-goi"><small>{vi ? 'Gợi ý' : 'Suggestions'}</small>
      {QUESTIONS.map(pair => { const question = pair[vi ? 0 : 1];
        return <button key={question} type="button" disabled={busy} onClick={() => ask(question)}>{question}<Icon d={ICONS.up} size={13} /></button>; })}</div>}
    <form className="hn-o" onSubmit={event => { event.preventDefault(); if (ask(draft)) setDraft(''); }}>
      <input value={draft} onChange={event => setDraft(event.target.value)} placeholder={vi ? 'Hỏi về kết quả này...' : 'Ask about these results...'} aria-label={vi ? 'Câu hỏi' : 'Question'} />
      <button type="submit" disabled={busy || !draft.trim()} aria-label={vi ? 'Gửi' : 'Send'}><Icon d={ICONS.up} size={14} /></button>
    </form>
  </section>;
}
