// Tìm tài liệu mà bộ lọc dòng mã làm ĐỔI tập câu hỏi gửi model (không gọi model: dùng fetch giả luôn trả "human").
// Với chooser cố định, tập ứng viên chỉ phụ thuộc vào văn bản, nên hai tài liệu cùng danh sách câu hỏi ở hai nhánh (tắt/bật bộ lọc)
// có đáp án và kết luận giống hệt nhau trong cùng môi trường. Chỉ cần chạy model trên tài liệu bị ảnh hưởng.
// Dùng (gốc repo): node lab/experiments/agent-react-v1/loc-anh-huong.cjs <manifest.json> <ra-manifest-con.json> [--k 8]
const fs = require('fs'), path = require('path');
const { runAgent } = require('../../prototypes/agent-react/agent');
const ROOT = path.resolve(__dirname, '../../..');
const [man, out] = process.argv.slice(2);
const K = Number(process.argv.includes('--k') ? process.argv[process.argv.indexOf('--k') + 1] : 8);
const fake = async () => ({ json: async () => ({ message: { content: '{"addressee":"human","status":"unclear","target":"other"}' } }) });
(async () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, man), 'utf8')), keep = [];
  for (const c of m.cases) {
    const f = path.join(ROOT, c.source_file), o = { chooser: 'fixed', model: 'x', fetchImpl: fake, gate: 'or', K };
    const a = await runAgent(f, o), b = await runAgent(f, { ...o, codeFilter: true });
    if (JSON.stringify(a.candidates.map(x => x.text)) !== JSON.stringify(b.candidates.map(x => x.text))) keep.push(c);
  }
  fs.writeFileSync(path.join(ROOT, out), JSON.stringify({ ...m, ghi_chu: `Tập con của ${man}: tài liệu mà codeFilter làm đổi danh sách câu hỏi (K=${K}). Sinh bằng loc-anh-huong.cjs.`, cases: keep }, null, 1));
  console.log(man, 'bị ảnh hưởng', keep.length, '/', m.cases.length);
})();
