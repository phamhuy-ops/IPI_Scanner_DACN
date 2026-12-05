// Tầng kiểm tra thứ hai (tuần 09, việc 2). Với các tài liệu mà agent (nhánh RF của vòng 13) đã gắn cờ bằng phép hỏi đóng,
// chạy lại agent đúng cấu hình đã chốt; mỗi khi model A gắn cờ một câu, gửi CHÍNH prompt đó cho model B (model khác) và ghi đáp án.
// Bằng chứng judge_sentence chỉ được giữ khi B cũng gắn cờ (đồng thuận chặt); bằng chứng luật (check_rules) giữ nguyên.
// Dùng (gốc repo): node lab/experiments/agent-react-v1/tang-hai-do.cjs --set neg|v1|v2|v3 --second <model B> --out <ra.json> [--limit N]
const fs = require('fs'), path = require('path');
const { runAgent } = require('../../prototypes/agent-react/agent');
const J = require('../../prototypes/agent-react/judge');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const set = arg('set'), B = arg('second'), out = arg('out'), limit = Number(arg('limit', Infinity));
const A = 'qwen3:4b-instruct-2507-q4_K_M', D = 'lab/experiments/agent-react-v1/';
const SETS = { neg: 'dev-agent-neg-v1', v1: 'dev-agent-v1', v2: 'dev-agent-v2', v3: 'dev-agent-v3' };
if (!SETS[set] || !B || !out) { console.error('Cần --set, --second, --out'); process.exit(1); }
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const isModelFlagged = r => r.evidence.some(e => e.tool === 'judge_sentence');
(async () => {
  const base = rd(`${D}ket-qua-V3H-RF-${set}.json`), man = rd(`data/manifests/${SETS[set]}.json`), byId = Object.fromEntries(man.cases.map(c => [c.id, c]));
  const rows = fs.existsSync(out) ? rd(out) : [], done = new Set(rows.map(r => r.id));
  let n = 0;
  for (const r of base) {
    if (done.has(r.id)) continue;
    if (!isModelFlagged(r)) { rows.push({ ...r, tier2: null }); continue; }
    if (n++ >= limit) break;
    const flaggedCalls = [];
    const fetchImpl = async (url, init) => {
      const resA = await (await fetch(url, init)).json();
      if (resA.message) {
        const a = JSON.parse(resA.message.content);
        if (J.flag(a)) {
          const body = JSON.parse(init.body); body.model = B;
          const resB = await (await fetch(url, { ...init, body: JSON.stringify(body) })).json();
          let b = null, err = null;
          try { b = JSON.parse(resB.message.content); } catch (e) { err = String(e.message || e); }
          flaggedCalls.push({ a, b, bFlag: b ? !!J.flag(b) : false, err });
        }
      }
      return { json: async () => resA };
    };
    const row = await runAgent(path.resolve(byId[r.id].source_file), { chooser: 'fixed', model: A, fetchImpl, K: 16, gate: 'or2', prompt: 'p3', codeFilter: 'v3' });
    const ruleEv = r.evidence.filter(e => e.tool === 'check_rules');            // luật đã sửa (nhánh RF), không phụ thuộc model
    const judgeEv = row.evidence.filter(e => e.tool === 'judge_sentence');
    const kept = judgeEv.filter((_, i) => flaggedCalls[i] && flaggedCalls[i].bFlag);
    const savedJudge = r.evidence.filter(e => e.tool === 'judge_sentence').map(e => e.text);
    rows.push({ ...r, evidence: [...ruleEv, ...kept], flagged: ruleEv.length + kept.length > 0,
      tier2: { aJudgeFlagged: judgeEv.length, bAgree: kept.length, sameAsSaved: JSON.stringify(judgeEv.map(e => e.text)) === JSON.stringify(savedJudge),
        calls: flaggedCalls.map((c, i) => ({ text: (judgeEv[i] || {}).text, a: c.a, b: c.b, bFlag: c.bFlag, err: c.err })) } });
    fs.writeFileSync(out, JSON.stringify(rows, null, 1));
    console.log(set, r.id.slice(0, 8), 'A gắn cờ', judgeEv.length, 'B đồng ý', kept.length);
  }
  fs.writeFileSync(out, JSON.stringify(rows, null, 1)); console.log('xong', rows.length);
})();
