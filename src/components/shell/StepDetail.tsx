import { useState } from 'react';

/** Một dòng của thẻ: nhãn + giá trị ("Thời gian: 12 ms"), mục bằng chứng ("- ..."), tiêu đề nhóm ("Bằng chứng (1):") hoặc ghi chú. */
function Line({ line }: { line: string }) {
  if (line.startsWith('- ')) return <div className="step-li">{line.slice(2)}</div>;
  const split = /^([^:]{1,24}): (.+)$/u.exec(line);
  if (split) return <div className="step-kv"><span className="step-key">{split[1]}</span><span className="step-val">{split[2]}</span></div>;
  return <div className={line.endsWith(':') ? 'step-group' : 'step-note'}>{line}</div>;
}

/** Thẻ chi tiết một bước điều tra (kiểu khối lệnh): dòng đầu là lệnh kèm nút sao chép, bên dưới là các dòng nhãn - giá trị. */
export function StepDetail({ text, vi }: { text: string; vi: boolean }) {
  const [copied, setCopied] = useState(false);
  const [command, ...rest] = text.split('\n');
  const copy = () => { void navigator.clipboard?.writeText(text).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500); }, () => undefined); };
  return <div className="step-card">
    <div className="step-head">
      <span className="step-cmd">{command}</span>
      <button type="button" className="step-copy" onClick={copy} aria-label={vi ? 'Sao chép chi tiết bước' : 'Copy step details'}>{copied ? (vi ? 'Đã chép' : 'Copied') : (vi ? 'Sao chép' : 'Copy')}</button>
    </div>
    <div className="step-body">{rest.map((line, index) => <Line key={`${index}-${line}`} line={line} />)}</div>
  </div>;
}
