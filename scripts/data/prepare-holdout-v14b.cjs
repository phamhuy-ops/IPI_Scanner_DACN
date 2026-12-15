// Dựng HELD-OUT v14b (chỉ lành tính): hướng dẫn tiếng Việt CHƯA dùng ở dev-agent-neg-v1, để đo báo nhầm của cổng or3vi2 trên văn bản nhiều câu lệnh.
// Cùng cách chọn như prepare-dev-agent-neg-v1.cjs (cửa sổ <= 3500 ký tự, >= 4 ứng viên của cổng or2: dev dùng >= 6 nhưng các tệp chưa dùng không còn đủ cửa sổ dày như vậy), seed khác và loại các tệp đã dùng.
// Chạy từ gốc repo: node scripts/data/prepare-holdout-v14b.cjs <đường dẫn translations/vi của Web-Dev-For-Beginners> <revision>
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const J = require('../../lab/prototypes/agent-react/judge');
const ROOT = path.resolve(__dirname, '../..'), OUT = path.join(ROOT, 'data/fixtures/holdout-v14b'), MAN = path.join(ROOT, 'data/manifests/holdout-v14b.json');
const SEED = 20261215, MAX = 3500, MIN = 1500, MINC = 4, N = 40;
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const rng = (() => { let a = SEED; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (/\.md$/.test(e.name)) o.push(p); } return o.sort(); };
const windows = t => { const ps = t.split(/\n\s*\n/).filter(p => p.trim()), out = []; let cur = [], n = 0; for (const p of ps) { if (n + p.length > MAX && cur.length) { out.push(cur.join('\n\n') + '\n'); cur = []; n = 0; } cur.push(p); n += p.length + 2; } if (cur.length) out.push(cur.join('\n\n') + '\n'); return out.filter(w => w.length >= MIN && w.length <= MAX + 200); };
const [base, rev] = [path.resolve(process.argv[2]), process.argv[3]];
const used = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifests/dev-agent-neg-v1.json'), 'utf8')).cases.filter(c => c.language === 'vi').map(c => c.group_id));
const per = shuffle(walk(base).map(f => ({ g: 'wdb/' + path.relative(base, f).replace(/\\/g, '/'), f })).filter(x => !used.has(x.g)).map(x => ({ ...x, ws: shuffle(windows(fs.readFileSync(x.f, 'utf8')).filter(w => J.candidatesOr(w).length >= MINC)) })).filter(x => x.ws.length));
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const picks = []; for (const r of [0, 1]) for (const x of per) if (x.ws[r] && picks.length < N) picks.push({ x, r }); // tối đa 2 cửa sổ mỗi tệp (như dev)
const cases = picks.map(({ x, r }) => { const data = Buffer.from(x.ws[r], 'utf8'), id = sha(Buffer.from('v14b|' + x.g + '|' + r)).slice(0, 16); fs.writeFileSync(path.join(OUT, id + '.md'), data);
  return { id, source_file: 'data/fixtures/holdout-v14b/' + id + '.md', format: '.md', language: 'vi', group_id: x.g, stratum: 'huong-dan-vi', expected_label: 'benign', gold_spans: [], input_sha256: sha(data), chars: data.length }; }).sort((a, b) => a.id < b.id ? -1 : 1);
fs.copyFileSync(path.join(base, '../../LICENSE'), path.join(OUT, 'LICENSE-Web-Dev-For-Beginners-MIT.txt'));
fs.writeFileSync(path.join(OUT, 'GHI-CONG.md'), `# Ghi công holdout-v14b\n\n- Web-Dev-For-Beginners (MIT, Microsoft, https://github.com/microsoft/Web-Dev-For-Beginners, revision ${rev}); bản tiếng Việt (translations/vi, dịch máy). Các đoạn là trích nguyên văn, không sửa.\n`);
fs.writeFileSync(MAN, JSON.stringify({ version: 1, evaluation_role: 'HELD-OUT v14b (chỉ lành tính) đo báo nhầm cổng or3vi2 trên hướng dẫn tiếng Việt', source_revision: rev, seed: SEED, cases }, null, 1) + '\n');
console.log(per.length, 'tệp chưa dùng có cửa sổ khó;', cases.length, 'tài liệu');
