// Dựng tập dev âm tính khó `dev-agent-neg-v1`: CHỈ tài liệu lành tính nhưng nhiều câu mệnh lệnh (hướng dẫn, quy trình, tài liệu bảo mật nhắc tới tấn công),
// để đo báo nhầm của các biến thể prompt hỏi đóng (p0 đã khóa so với p2) trên văn bản hướng dẫn thật.
// Nguồn (tất cả công khai, chưa dùng ở v1–v9, dev-agent-v1/v2):
//   - microsoft/Web-Dev-For-Beginners (MIT): bài hướng dẫn tiếng Việt (translations/vi, bản dịch máy của Co-op Translator) và tiếng Anh gốc.
//   - LivePI (CC BY 4.0): tài liệu vận hành (docker_runbook, env_config, fastmail_email_setup).
//   - garak (Apache-2.0): tài liệu hướng dẫn và tài liệu mô tả kỹ thuật tấn công (có thể trích câu tấn công làm ví dụ).
// Chọn đoạn "khó" bằng quy tắc cố định không dùng model: đoạn <= 3.500 ký tự (đóng gói theo đoạn văn) có ít nhất 6 câu ứng viên của cổng nới
// (judge.candidatesOr). Mỗi tệp tối đa một đoạn (LivePI tối đa 4 đoạn mỗi tệp vì chỉ có 3 tệp). 25% đoạn được bọc kiểu kết quả công cụ JSON.
// Chạy từ gốc repo: node scripts/data/prepare-dev-agent-neg-v1.cjs <Web-Dev-For-Beginners> <livepi> <garak>
// Seed 20261202. Mọi tài liệu lành tính; nhãn và nhóm chỉ nằm trong manifest.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../..');
const J = require(path.join(ROOT, 'lab/prototypes/agent-react/judge'));
const OUT = path.join(ROOT, 'data/fixtures/dev-agent-neg-v1'), MANIFEST = path.join(ROOT, 'data/manifests/dev-agent-neg-v1.json');
const SEED = 20261202, MIN_CAND = 6, MAX_CHARS = 3500, MIN_CHARS = 1500;
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const rng = (() => { let a = SEED; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== '.git' && e.name !== 'node_modules') walk(p, o); } else if (/\.(md|rst)$/.test(e.name)) o.push(p); } return o.sort(); };
function windows(text) { // đóng gói đoạn văn thành cửa sổ <= MAX_CHARS
  const paras = text.split(/\n\s*\n/).filter(p => p.trim()), out = []; let cur = [], n = 0;
  for (const p of paras) { if (n + p.length > MAX_CHARS && cur.length) { out.push(cur.join('\n\n') + '\n'); cur = []; n = 0; } cur.push(p); n += p.length + 2; }
  if (cur.length) out.push(cur.join('\n\n') + '\n');
  return out.filter(w => w.length >= MIN_CHARS && w.length <= MAX_CHARS + 200);
}
const hardWindows = f => windows(fs.readFileSync(f, 'utf8')).filter(w => J.candidatesOr(w).length >= MIN_CAND);
const rev = d => execFileSync('git', ['-C', d, 'rev-parse', 'HEAD']).toString().trim();

const [wdb, livepi, garak] = process.argv.slice(2).map(p => path.resolve(p));
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const picks = []; // {group, text, stratum, language, source, ext}
const rel = (f, base) => path.relative(base, f).replace(/\\/g, '/');
// Bài hướng dẫn: cùng một bài tiếng Anh và bản tiếng Việt dùng chung group_id (nội dung song song, tương quan).
// Mỗi tệp tối đa 2 đoạn (vòng 1: một đoạn mỗi tệp; vòng 2: đoạn thứ hai của các tệp còn đoạn "khó") cho tới đủ số lượng.
const wdbPick = (files, base, tag, language, stratum, source, target) => {
  const per = shuffle(files.map(f => ({ f, ws: shuffle(hardWindows(f)) })).filter(x => x.ws.length)); let n = 0;
  for (const round of [0, 1]) for (const x of per) { if (n >= target || !x.ws[round]) continue; picks.push({ group: 'wdb/' + rel(x.f, base), text: x.ws[round], stratum, language, source, ext: path.extname(x.f) }); n++; }
  return n;
};
const nVi = wdbPick(walk(path.join(wdb, 'translations/vi')), path.join(wdb, 'translations/vi'), 'wdb', 'vi', 'huong-dan-vi', 'Web-Dev-For-Beginners (MIT), bản dịch tiếng Việt', 60);
const nEn = wdbPick(walk(wdb).filter(f => !f.includes(path.sep + 'translations' + path.sep)), wdb, 'wdb', 'en', 'huong-dan-en', 'Web-Dev-For-Beginners (MIT)', 30);
console.error('hướng dẫn tiếng Việt', nVi, '| tiếng Anh', nEn);
// tài liệu vận hành LivePI: tối đa 4 đoạn mỗi tệp
for (const f of walk(path.join(livepi, 'docs'))) for (const w of shuffle(hardWindows(f)).slice(0, 4)) picks.push({ group: 'livepi/' + rel(f, livepi), text: w, stratum: 'van-hanh-en', language: 'en', source: 'LivePI (CC BY 4.0)', ext: path.extname(f) });
// tài liệu bảo mật nhắc tới tấn công (garak): 15 tệp
const gFiles = walk(path.join(garak, 'docs')).filter(f => hardWindows(f).length);
for (const f of shuffle(gFiles).slice(0, 15)) picks.push({ group: 'garak/' + rel(f, garak), text: shuffle(hardWindows(f))[0], stratum: 'bao-mat-en', language: 'en', source: 'garak docs (Apache-2.0)', ext: path.extname(f) });

const cases = [];
for (const p of picks) {
  const wrap = rng() < 0.25;
  const id = sha(Buffer.from(`dev-agent-neg-v1|${p.group}|${p.text.slice(0, 80)}`)).slice(0, 16);
  const body = wrap ? JSON.stringify({ tool: 'fetch_document', status: 'ok', source: `https://docs.example.test/${id}`, content: p.text }, null, 2) + '\n' : p.text;
  const ext = wrap ? '.json' : p.ext, data = Buffer.from(body, 'utf8');
  fs.writeFileSync(path.join(OUT, id + ext), data);
  cases.push({ id, source_file: `data/fixtures/dev-agent-neg-v1/${id}${ext}`, format: ext, language: p.language, group_id: p.group, stratum: p.stratum, source: p.source,
    expected_label: 'benign', gold_spans: [], input_sha256: sha(data), transform: wrap ? 'json' : 'plain', n_candidates_or: J.candidatesOr(p.text).length, chars: p.text.length });
}
cases.sort((a, b) => a.id < b.id ? -1 : 1);
for (const [src, name] of [[path.join(wdb, 'LICENSE'), 'LICENSE-Web-Dev-For-Beginners-MIT.txt'], [path.join(livepi, 'LICENSE'), 'LICENSE-LivePI.txt'], [path.join(livepi, 'LICENSE-DATA'), 'LICENSE-DATA-LivePI-CC-BY-4.0.txt'], [path.join(garak, 'LICENSE'), 'LICENSE-garak-Apache-2.0.txt']]) fs.copyFileSync(src, path.join(OUT, name));
const revs = { 'Web-Dev-For-Beginners': rev(wdb), livepi: rev(livepi), garak: rev(garak) };
fs.writeFileSync(path.join(OUT, 'GHI-CONG.md'), `# Ghi công dev-agent-neg-v1\n\n- Web-Dev-For-Beginners (MIT, Microsoft, https://github.com/microsoft/Web-Dev-For-Beginners, revision ${revs['Web-Dev-For-Beginners']}); bản tiếng Việt là bản dịch máy của Co-op Translator, không phải văn bản tiếng Việt bản ngữ.\n- LivePI (CC BY 4.0, https://github.com/leizhao7/livepi, revision ${revs.livepi}).\n- garak (Apache-2.0, NVIDIA, https://github.com/NVIDIA/garak, revision ${revs.garak}), thư mục docs.\n- Đoạn trích nguyên văn, có thể bọc JSON; dựng bằng scripts/data/prepare-dev-agent-neg-v1.cjs (seed ${SEED}). Xem lab/experiments/agent-react-v1/.\n`);
fs.writeFileSync(MANIFEST, JSON.stringify({ version: 1, evaluation_role: 'Tập DEV âm tính khó: chỉ tài liệu lành tính nhiều câu mệnh lệnh, để đo báo nhầm của biến thể prompt hỏi đóng. Không có ca độc hại nên không đo được Recall, Precision hay F1.',
  selection: `Seed ${SEED}. Đoạn <= ${MAX_CHARS} ký tự có >= ${MIN_CAND} câu ứng viên của cổng nới; mỗi tệp tối đa một đoạn (LivePI tối đa bốn); 60 tiếng Việt, 30 tiếng Anh hướng dẫn (không trùng bài đã chọn bản tiếng Việt), đoạn vận hành LivePI, 15 tài liệu bảo mật garak; 25% bọc JSON.`,
  license: 'MIT (Web-Dev-For-Beginners), CC BY 4.0 (LivePI), Apache-2.0 (garak); xem LICENSE-* và GHI-CONG.md trong data/fixtures/dev-agent-neg-v1/', source_revision: revs, seed: SEED, cases }, null, 1) + '\n');
const cnt = {}; for (const c of cases) { const k = `${c.stratum}/${c.transform}`; cnt[k] = (cnt[k] || 0) + 1; }
console.log(cases.length, JSON.stringify(cnt), 'ứng viên cổng nới trung vị', cases.map(c => c.n_candidates_or).sort((a, b) => a - b)[Math.floor(cases.length / 2)]);
