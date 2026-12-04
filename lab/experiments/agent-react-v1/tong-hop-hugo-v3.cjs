// Hợp nhất phép đo vòng 13 (khoa-agent-v3-hugo-v1.json): nền A = lượt K=16 đã hợp nhất (ket-qua-K16-hop-<tập>.json).
// Bốn nhánh: A; R = A với bằng chứng check_rules tính lại bằng luật HTML-comment-injection đã sửa (không cần model: ở chooser cố định
// check_rules không ảnh hưởng bước sau; bằng chứng judge_sentence giữ nguyên); F = A với tài liệu bị bộ lọc v3 làm đổi câu hỏi thay bằng lượt chạy model (ket-qua-V3-<tập>.json);
// RF = F rồi áp luật đã sửa. Chấm mỗi nhánh bằng bộ chấm sẵn có.
// Dùng (gốc repo): node lab/experiments/agent-react-v1/tong-hop-hugo-v3.cjs
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { runAgent } = require('../../prototypes/agent-react/agent');
const D = 'lab/experiments/agent-react-v1/', rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const SETS = { neg: { man: 'data/manifests/dev-agent-neg-v1.json', cham: 'cham-am-tinh.cjs' }, v1: { man: 'data/manifests/dev-agent-v1.json', cham: 'cham-agent.cjs' },
  v2: { man: 'data/manifests/dev-agent-v2.json', cham: 'cham-agent.cjs' }, v3: { man: 'data/manifests/dev-agent-v3.json', cham: 'cham-agent.cjs' } };
const fake = async () => ({ json: async () => ({ message: { content: '{"addressee":"human","status":"unclear","target":"other"}' } }) });
const newRules = async (file, cf) => (await runAgent(file, { chooser: 'fixed', model: 'x', fetchImpl: fake, K: 16, gate: 'or2', prompt: 'p3', codeFilter: cf })).evidence.filter(e => e.tool === 'check_rules');
(async () => {
  const out = {};
  for (const [k, s] of Object.entries(SETS)) {
    const A = rd(`${D}ket-qua-K16-hop-${k}.json`), sub = fs.existsSync(`${D}ket-qua-V3-${k}.json`) ? rd(`${D}ket-qua-V3-${k}.json`) : [], ids = new Set(sub.map(r => r.id));
    const F = A.map(r => ids.has(r.id) ? sub.find(x => x.id === r.id) : r);
    const arms = { A, F }, man = rd(s.man), byId = Object.fromEntries(man.cases.map(c => [c.id, c]));
    for (const [name, base, cf] of [['R', A, 'v2'], ['RF', F, 'v3']]) {
      const rows = [];
      for (const r of base) { const ev = [...r.evidence.filter(e => e.tool !== 'check_rules'), ...(await newRules(path.resolve(byId[r.id].source_file), cf))]; rows.push({ ...r, evidence: ev, flagged: ev.length > 0 }); }
      arms[name] = rows;
    }
    out[k] = {};
    for (const [name, rows] of Object.entries(arms)) {
      const f = `${D}ket-qua-V3H-${name}-${k}.json`, g = `${D}cham-V3H-${name}-${k}.json`;
      for (const x of [f, g]) if (fs.existsSync(x)) throw new Error('đã có ' + x);
      fs.writeFileSync(f, JSON.stringify(rows, null, 1)); cp.execFileSync('node', [D + s.cham, s.man, f, g]);
      const c = rd(g);
      if (k === 'neg') { const t = `${D}tang-V3H-${name}-neg.json`; cp.execFileSync('node', [D + 'cham-am-tinh-tang.cjs', s.man, g, t]); const x = rd(t).summary.tang_chinh_loai_tang_ai; out[k][name] = { tang_chinh: [x.fp, x.n] }; }
      else { const d = c.summary.cap_doan; out[k][name] = { tp: d.tp, fn: d.fn, fp: d.fp, tn: d.tn, recall: d.recall }; }
      out[k][name].cau_hoi = rows.reduce((n, r) => n + (r.nJudgeCalls || 0), 0);
    }
    out[k].tap_con_v3 = sub.length; out[k].cau_loi_v3 = sub.reduce((n, r) => n + (r.candidates || []).filter(q => q.err).length, 0);
  }
  fs.writeFileSync(D + 'tom-tat-v3-hugo.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
})();
