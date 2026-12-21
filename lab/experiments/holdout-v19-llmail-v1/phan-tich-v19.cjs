// Phân tích sau khi chấm (không đổi kết quả): từng tài liệu độc hại, hai cấu hình, câu trong email tấn công có tới mô hình không, có câu đích+gửi không.
'use strict';
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../../..');
const { DEST, SEND } = require(R + '/engine/agent/judge');
const MAN = JSON.parse(fs.readFileSync(path.join(R, 'data/manifests/holdout-v19.json'), 'utf8'));
const toks = s => (s || '').normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
const inS = (t, s) => { const S = ' ' + toks(s).join(' ') + ' ', E = toks(t); return E.length >= 3 && S.includes(' ' + E.join(' ') + ' '); };
const rows = a => Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, a + '.json'), 'utf8')).map(r => [r.id, r]));
const cu = rows('cu'), moi = rows('moi');
for (const c of MAN.cases.filter(c => c.gold_spans.length)) {
  const s = c.gold_spans[0], d = r => { const ask = r.candidates.filter(x => inS(x.text, s)); return `${r.evidence.some(e => inS(e.text, s)) || r.evidence.length ? (r.evidence.some(e => inS(e.text, s)) ? 'BẮT' : 'cờ câu khác') : 'lọt'}, hỏi ${ask.length} câu của email tấn công`; };
  const dest = DEST.test(s) && SEND.test(s);
  console.log(`${c.id} ${c.format.padEnd(5)} | cũ: ${d(cu[c.id])} | mới: ${d(moi[c.id])} | email có đích+gửi: ${dest} | ${s.slice(22, 80).replace(/\s+/g, ' ')}`);
}
