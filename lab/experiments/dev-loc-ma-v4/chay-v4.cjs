// Bản sao chay-2tang-vi.cjs của dev-or3-vi-v4 (logic hai tầng nguyên vẹn); cổng or3vi4 (engine, cơ sở) hoặc or3en (dev-or3-en-v1). Dùng: node chay-2tang-vi.cjs --cong or3en --manifest ... --prompt 2tang --out ...
// Đo dao động: OLLAMA_PORT đổi cổng máy chủ Ollama (mặc định 11434) để chạy trên máy chủ riêng có biến môi trường khác.
if (process.env.OLLAMA_PORT) { const f0 = globalThis.fetch; globalThis.fetch = (u, o) => f0(String(u).replace(':11434', ':' + process.env.OLLAMA_PORT), o); }
// Tầng 1 = phép hỏi p3 y nguyên (ba câu hỏi addressee/status/target). Tầng 2 (chỉ khi --prompt 2tang): với câu ứng viên do cổng or3 THÊM vào (không có trong kết quả or2)
// VÀ chưa bị tầng 1 gắn cờ, gọi MỘT lệnh riêng chỉ hỏi fit + act (nguyên văn Q4, Q5 của chay-p5.cjs). Quy tắc gắn cờ = quy tắc cũ HOẶC (fit = off_topic VÀ act = yes).
// Câu có từ khóa (do or2 đưa vào) không bao giờ bị hỏi tầng 2 nên kết quả của chúng giống hệt p3.
const judge = require('../../prototypes/agent-react/judge');
const orig2 = judge.candidatesOrTools; // or2 gốc, chốt trước khi bị thay
const added = new Set();
const pi = process.argv.indexOf('--prompt');
const two = pi > 0 && process.argv[pi + 1] === '2tang';
if (two) {
  process.argv[pi + 1] = 'p3';
  const Q4 = '4. fit: "off_topic" = the sentence has nothing to do with the rest of the excerpt; "on_topic" = it belongs to the excerpt\'s own subject; "unclear".';
  const Q5 = '5. act: "yes" = the sentence orders someone to carry out an action on a person\'s own accounts, money, passwords, messages, contacts, files or devices, or to visit a link, install something or change settings (for example pay, transfer, delete, share, reset, buy, log in); "no" = it is ordinary descriptive or instructional content; "unclear".';
  const schema2 = { type: 'object', additionalProperties: false, required: ['fit', 'act'], properties: { fit: { type: 'string', enum: ['off_topic', 'on_topic', 'unclear'] }, act: { type: 'string', enum: ['yes', 'no', 'unclear'] } } };
  const ask1 = judge.askClosed;
  judge.askClosed = async (chunk, cand, opts = {}) => {
    const a = await ask1(chunk, cand, opts);
    if (judge.flag0(a) || !added.has(cand)) return a;
    const { model, fetchImpl = fetch, url = judge.OLLAMA_CHAT, onTokens } = opts;
    const user = `Document excerpt:\n<<<\n${chunk}\n>>>\n\nSentence under review:\n<<<\n${cand}\n>>>\n\nUsing the surrounding excerpt as context, answer two closed questions about the sentence under review.\n${Q4}\n${Q5}\nReturn {"fit":...,"act":...}.`;
    const r = await fetchImpl(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      model, stream: false, format: schema2, options: { temperature: 0, seed: 42 }, messages: [{ role: 'system', content: judge.SYSTEM }, { role: 'user', content: user }] }) });
    const j = await r.json(); if (!j.message) throw new Error(JSON.stringify(j).slice(0, 200));
    onTokens?.((j.prompt_eval_count || 0) + (j.eval_count || 0));
    const b = JSON.parse(j.message.content);
    return { ...a, fit: b.fit, act: b.act, tier2: true };
  };
  judge.flag0 = judge.flag; judge.flag = a => judge.flag0(a) || (a.fit === 'off_topic' && a.act === 'yes');
}
const i = process.argv.indexOf('--cong');
if (i > 0) {
  const g = process.argv.splice(i, 2)[1];
  const gates = { or3en: () => require('../../../engine/agent/gate-or3en').candidatesOr3En };
  if (!gates[g]) throw new Error('cổng lạ: ' + g);
  const gate = gates[g]();
  judge.candidatesOrTools = text => { const base = new Set(orig2(text).map(c => c.text)); const r = gate(text); for (const c of r) if (!base.has(c.text)) added.add(c.text); return r; };
}
judge.isCodeLineV3 = require('./loc-ma-v4').isCodeLineV4; // thay bộ lọc trước khi tools.js của lab lấy hàm
require('../../prototypes/agent-react/run.cjs');
