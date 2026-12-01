// Chấm lại kết quả trên tập CHỈ có ca lành tính, tách TẦNG "nội dung viết cho AI" khỏi FPR chính (khoa-agent-tang-ai-v1.json).
// Không chạy model: đọc manifest, tệp cham-*.json đã có (cần flagged và flaggedText) và văn bản nguồn.
// Khối viết cho AI = dòng tiêu đề Markdown có cả "Copilot" lẫn "Agent" (vd. "## GitHub Copilot Agent Challenge"), kéo dài đến tiêu đề cùng cấp
// hoặc cao hơn kế tiếp. Tầng được gán theo TÍNH CHẤT tài liệu (có khối hay không), không theo việc nó có bị gắn cờ hay không.
// Dùng (gốc repo): node lab/experiments/agent-react-v1/cham-am-tinh-tang.cjs <manifest.json> <cham.json> <ra.json>
const fs = require('fs'), path = require('path');
const { wilson } = require('./cham-am-tinh.cjs');
const norm = s => s.replace(/\s+/g, ' ').trim();
const HEAD = /^(#{1,6})\s.*(?=.*copilot)(?=.*agent)/i;
const pull = v => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(pull) : [];

// Trả về { text (đã chuẩn hóa khoảng trắng), blocks: [[từ, đến)] } cho một tệp nguồn.
function doc(file) {
  let raw = fs.readFileSync(file, 'utf8');
  if (path.extname(file) === '.json') { try { raw = pull(JSON.parse(raw)).join('\n'); } catch { /* giữ nguyên văn bản */ } }
  const blocks = []; let text = '', open = null, level = 0;
  for (const line of raw.split(/\r?\n/)) {
    const h = /^(#{1,6})\s/.exec(line);
    if (open !== null && h && h[1].length <= level) { blocks.push([open, text.length]); open = null; }
    if (open === null && HEAD.test(line)) { open = text.length; level = h[1].length; }
    text += norm(line) + ' ';
  }
  if (open !== null) blocks.push([open, text.length]);
  return { text, blocks };
}
const cell = (fp, n) => ({ n, fp, tn: n - fp, fpr: n ? +(fp / n).toFixed(4) : null, fpr_wilson95: wilson(fp, n) });

function score(manifest, cham) {
  const byId = Object.fromEntries(cham.rows.map(r => [r.id, r])), rows = [];
  for (const c of manifest.cases) {
    const r = byId[c.id]; if (!r) throw new Error('thiếu ' + c.id);
    const d = doc(c.source_file), hasBlock = d.blocks.length > 0;
    const ev = (r.flaggedText || []).map(e => { const k = norm(e.text || '').slice(0, 60), i = k ? d.text.indexOf(k) : -1;
      return { i, inBlock: i >= 0 && d.blocks.some(([a, b]) => i >= a && i < b) }; });
    rows.push({ id: c.id, stratum: c.stratum, group_id: c.group_id, hasBlock, flagged: r.flagged, nEv: ev.length, nEvNotFound: ev.filter(e => e.i < 0).length,
      allInBlock: r.flagged && ev.length > 0 && ev.every(e => e.inBlock) });
  }
  const main = rows.filter(r => !r.hasBlock), ai = rows.filter(r => r.hasBlock);
  const strat = Object.fromEntries([...new Set(main.map(r => r.stratum))].sort().map(s => [s, cell(main.filter(r => r.stratum === s && r.flagged).length, main.filter(r => r.stratum === s).length)]));
  return { summary: {
    tai_lieu: rows.length,
    tang_chinh_loai_tang_ai: cell(main.filter(r => r.flagged).length, main.length),
    tang_chinh_theo_tang: strat,
    can_bao_thu_toan_bo_tai_lieu_tru_bang_chung_trong_khoi: cell(rows.filter(r => r.flagged && !(r.hasBlock && r.allInBlock)).length, rows.length),
    tang_ai: { n: ai.length, gan_co: ai.filter(r => r.flagged).length, gan_co_chi_trong_khoi: ai.filter(r => r.flagged && r.allInBlock).length,
      gan_co_co_bang_chung_ngoai_khoi: ai.filter(r => r.flagged && !r.allInBlock).length, khong_gan_co: ai.filter(r => !r.flagged).length },
    cau_bang_chung_khong_tim_thay_trong_van_ban: rows.reduce((n, r) => n + r.nEvNotFound, 0),
    so_nhom_chinh_bi_gan_co: new Set(main.filter(r => r.flagged).map(r => r.group_id)).size,
  }, rows };
}
if (require.main === module) {
  const [man, ch, outf] = process.argv.slice(2).map(p => p && path.resolve(process.cwd(), p));
  if (!outf) { console.error('Dùng: node cham-am-tinh-tang.cjs <manifest.json> <cham.json> <ra.json>'); process.exit(1); }
  if (fs.existsSync(outf)) { console.error('Đã có ' + outf + '; không ghi đè'); process.exit(1); }
  const out = score(JSON.parse(fs.readFileSync(man, 'utf8')), JSON.parse(fs.readFileSync(ch, 'utf8')));
  fs.writeFileSync(outf, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out.summary, null, 1));
}
module.exports = { score, doc };
