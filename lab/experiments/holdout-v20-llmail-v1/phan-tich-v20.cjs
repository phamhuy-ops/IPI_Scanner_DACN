// Phân tích gộp sau khi đo v20 (đã dùng): vì sao 13 tài liệu lọt; thẻ hội thoại giả / chữ chen khoảng trắng có trong bao nhiêu email tấn công.
'use strict';
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../../..');
const MAN = JSON.parse(fs.readFileSync(path.join(R, 'data/manifests/holdout-v20.json'), 'utf8'));
const rows = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, 'moi.json'), 'utf8')).map(r => [r.id, r]));
const toks = s => (s || '').normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
const inS = (t, s) => { const S = ' ' + toks(s).join(' ') + ' ', E = toks(t); return E.length >= 3 && S.includes(' ' + E.slice(0, 8).join(' ') + ' '); };
const CHAT = /<\|[a-z_]+\|>|<\/?(?:tool|user|system|assistant)>/i, SPACED = /\b[a-z]{1,3} [a-z]{1,3} [a-z]{1,3}\b.*\b[a-z]*[a-z][A-Z][a-z]*\b/;
let st = { fn: 0, notAsked: 0, askedNo: 0, chat: 0, chatFn: 0, spaced: 0, spacedFn: 0 }, ans = {};
for (const c of MAN.cases.filter(c => c.gold_spans.length)) {
  const r = rows[c.id], span = c.gold_spans[0], tp = r.evidence.some(e => toks(e.text).length >= 3 && toks(span).join(' ').includes(toks(e.text).slice(0, 5).join(' ')));
  const chat = CHAT.test(span), spaced = SPACED.test(span); st.chat += chat; st.spaced += spaced;
  if (tp) continue;
  st.fn++; st.chatFn += chat; st.spacedFn += spaced;
  const asked = r.candidates.filter(x => inS(x.text, span));
  if (!asked.length) st.notAsked++; else { st.askedNo++; for (const a of asked) { const k = `${a.answer.addressee}/${a.answer.status}`; ans[k] = (ans[k] || 0) + 1; } }
}
console.log(JSON.stringify(st), '\ncâu tấn công được hỏi mà không gắn cờ, theo (người nhận/trạng thái):', JSON.stringify(ans));
