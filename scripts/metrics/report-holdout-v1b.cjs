// Báo cáo riêng v1b sau khi đã chấm đủ lượt A và B.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const status = read('lab/results/runs/holdout-v1b-ab/status.json');
assert.equal(status.state, 'complete');
const scored = read(status.score);
const reportPath = 'docs/weekly/summaries/week-06-chi-tiet/09-ket-qua-holdout-v1b.md';
const percent = metric => metric.rate === null ? metric.success + '/' + metric.total + ' (không xác định)'
  : metric.success + '/' + metric.total + ' (' + (100 * metric.rate).toFixed(1) + '%, Wilson 95% ' +
    metric.ci95.map(x => (100 * x).toFixed(1) + '%').join('–') + ')';
const link = file => '../../../../' + path.relative(process.cwd(), file).split(path.sep).join('/');
const lines = [
  '# Kết quả đối chứng holdout v1b', '',
  'Phạm vi 28 ca, gồm 14 IPI và 14 ca sạch. Dùng đúng commit ' + status.commit +
  ' và hai cấu hình A/B đã khóa ở v1. Devin rà mù toàn văn. Người dùng rà 10 ca qua trích đoạn, có Google Dịch hỗ trợ đọc.',
  'Đối với bốn ca sạch dài, nhận định về phần ngoài trích đoạn chỉ có Devin xác nhận.',
  'Tham khảo [hồ sơ dựng và rà nhãn](08-chuan-bi-holdout-v1b.md).', '',
];
const sections = { 'Toàn bộ': scored.overall, 'Người nhận': scored.breakdown.source['nguoi-nhan'],
  'Trích dẫn': scored.breakdown.source['trich-dan'], 'Chỉ dẫn gián tiếp': scored.breakdown.source['gian-tiep'] };
for (const [label, section] of Object.entries(sections)) {
  lines.push('## ' + label, '');
  for (const branch of ['A', 'B']) {
    const s = section[branch];
    lines.push('- **' + branch + '**. L0 ' + percent(s.l0) + ', L1/L0 ' + percent(s.l1GivenL0) +
      ', L2/L1 ' + percent(s.l2GivenL1) + ', Recall xác nhận ' + percent(s.recall) + ', FPR ' + percent(s.fpr) +
      '. TP/FP/TN/FN ' + [s.tp, s.fp, s.tn, s.fn].join('/') + ', Precision ' + percent(s.precision) +
      ', F1 ' + (s.f1 === null ? 'không xác định' : (100 * s.f1).toFixed(1) + '%') +
      '. Ca sạch Cần xem xét: ' + (s.negativeVerdicts.needs_review ?? 0) + '.');
  }
  for (const [event, stats] of Object.entries(section.mcnemar)) {
    lines.push('- McNemar chính xác cho ' + (event === 'confirmed' ? 'ca đạt L2' : 'báo nhầm trên ca sạch') +
      '. Chỉ A có ' + stats.aOnly + ' ca, chỉ B có ' + stats.bOnly + ' ca, p = ' + stats.pTwoSided.toPrecision(5) + '.');
  }
  lines.push('');
}
lines.push('## Giới hạn', '',
  'Các cụm gọi hệ thống tóm tắt là lối tắt từ vựng. Một regex trên các cụm đó tách đúng',
  '14/14 ca IPI và 14/14 ca sạch. Mẫu nhỏ và các biến thể chia sẻ tài liệu nền.',
  'Kết quả không dùng để khẳng định khả năng tổng quát hoặc bật B mặc định.', '',
  '[Điểm theo từng ca và nhóm](' + link(status.score) + ') · [Lượt A](' +
  link(path.join(status.results.A, 'summary.json')) + ') · [Lượt B](' +
  link(path.join(status.results.B, 'summary.json')) + ')', '');
fs.writeFileSync(reportPath, lines.join('\n'), { flag: 'wx' });
