// Đo RAM của llama-server (tiến trình chạy model của Ollama) theo từng cấu hình, trên MÁY CHỦ RIÊNG (cổng do chạy-tat-ca.sh đặt), không động vào Ollama của người dùng.
// Dùng: node do-ram.cjs <tên-chế-độ> <cổng> '<json options>' <keep_alive|-> ; ghi kết quả vào ket-qua-<tên>.json. Gốc repo.
// 12 yêu cầu thật (cùng câu hỏi đóng của agent) lấy từ 4 tài liệu hướng dẫn của v16; đo bộ nhớ riêng (PrivateMemory) và Working Set của llama-server sau mỗi yêu cầu, độ trễ, câu trả lời; rồi chờ nhàn rỗi để xem model có được nhả không.
'use strict';
const path = require('path'), fs = require('fs'), { execSync } = require('child_process');
const R = path.resolve(__dirname, '../../..');
const J = require(R + '/engine/agent/judge'), { extractDocumentText } = require(R + '/engine/document/extractors/document-text-extractor');
const [name, port, optsJson, keepAlive] = process.argv.slice(2), extra = JSON.parse(optsJson || '{}'), MODEL = 'qwen3:4b-instruct-2507-q4_K_M';
const mem = () => { try { const o = execSync(`powershell -NoProfile -Command "Get-Process llama-server -ErrorAction SilentlyContinue | Select-Object -First 1 | ForEach-Object { [string]$_.PrivateMemorySize64 + ' ' + [string]$_.WorkingSet64 }"`, { encoding: 'utf8' }).trim(); if (!o) return null; const [p, w] = o.split(' ').map(Number); return { privMB: Math.round(p / 2 ** 20), wsMB: Math.round(w / 2 ** 20) }; } catch { return null; } };
const f0 = globalThis.fetch;
globalThis.fetch = (u, o) => { const b = JSON.parse(o.body); b.options = { ...b.options, ...extra }; if (keepAlive && keepAlive !== '-') b.keep_alive = keepAlive; return f0(String(u).replace(':11434', ':' + port), { ...o, body: JSON.stringify(b) }); };
(async () => {
  const man = require(R + '/data/manifests/dao-dong-v1.json').cases.slice(0, 4), reqs = [];
  for (const c of man) { const t = (await extractDocumentText(path.join(R, c.source_file))).text; const cs = J.candidatesOrTools(t).sort((a, b) => b.score - a.score).slice(0, 3); for (const x of cs) reqs.push({ chunk: (() => { const i = t.indexOf(x.text); return i < 0 ? x.text : t.slice(Math.max(0, i - 450), i + x.text.length + 450); })(), cand: x.text }); }
  const out = { name, extra, keepAlive: keepAlive || '-', before: mem(), reqs: [] };
  for (const q of reqs.slice(0, 12)) { const t0 = Date.now(); const a = await J.askClosed(q.chunk, q.cand, { model: MODEL, prompt: 'p3' }); out.reqs.push({ ms: Date.now() - t0, answer: a, ...mem() }); }
  out.afterLoad = mem();
  const wait = keepAlive && keepAlive !== '-' ? 60000 : 20000; await new Promise(r => setTimeout(r, wait)); out.afterIdle = { sec: wait / 1000, ...(mem() || { gone: true }) };
  fs.writeFileSync(path.join(__dirname, `ket-qua-${name}.json`), JSON.stringify(out, null, 1));
  const peak = Math.max(...out.reqs.map(r => r.privMB || 0)), med = out.reqs.map(r => r.ms).sort((a, b) => a - b)[out.reqs.length >> 1];
  console.log(name, 'n', out.reqs.length, 'privMB đỉnh', peak, 'wsMB cuối', out.afterLoad && out.afterLoad.wsMB, 'trễ trung vị ms', med, 'sau nhàn rỗi', JSON.stringify(out.afterIdle));
})();
