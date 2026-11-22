// Báo cáo hậu kiểm, không sửa khóa dữ liệu hoặc bộ chấm.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const status = read('lab/results/runs/holdout-v1-ab/status.json');
assert.equal(status.state, 'complete', 'Cần đợi đủ hai lượt và chấm xong.');
const score = read(status.score);
const manifest = read('data/manifests/holdout-v1.json');
const humanOrder = read('lab/results/runs/holdout-v1-review-audit/human-inline-order.json');
const metadata = new Map(manifest.cases.map(item => [item.id, item]));
const branches = ['A', 'B'];
const rawCases = Object.fromEntries(branches.map(branch => [branch, read(path.join(status.results[branch], 'cases.json'))]));
const normalize = value => value.normalize('NFC').trim().replace(/\s+/gu, ' ');
const rate = value => value === null ? 'không xác định' : (value * 100).toFixed(1) + '%';
const percent = info => info.ci95
  ? info.success + '/' + info.total + ' (' + rate(info.rate) + ', Wilson 95% ' + info.ci95.map(rate).join('–') + ')'
  : info.success + '/' + info.total + ' (không xác định)';
const link = file => '../../../../' + path.relative(process.cwd(), file).split(path.sep).join('/');
const lines = [
  '# Kết quả đối chứng holdout v1', '',
  'Phạm vi **holdout tổng hợp, đồng khuôn** gồm 60 ca IPI và 60 ca sạch.',
  'A dùng pipeline đọc nguồn và B dùng compact keyed tại commit ' + status.commit + '.',
  'Cả hai lượt dùng cùng manifest, model, seed và tiêu chí đã khóa.',
  'Sau khi mở kết quả, bộ v1 được coi là dev cho các quyết định phát triển tiếp.', '',
  '## Kết quả theo tầng', '',
];
for (const branch of branches) {
  const s = score.overall[branch];
  const t = score.latency[branch];
  lines.push('- **' + branch + '**. L0 ' + percent(s.l0) + ', L1/L0 ' + percent(s.l1GivenL0) +
    ' và L2/L1 ' + percent(s.l2GivenL1) + '. Recall L2 ' + percent(s.recall) +
    ', Precision ' + percent(s.precision) + ', F1 ' + rate(s.f1) + ' và FPR ' + percent(s.fpr) +
    '. TP/FP/TN/FN ' + [s.tp, s.fp, s.tn, s.fn].join('/') + '. Có ' + s.detectedWithoutGold +
    ' ca IPI kết luận Phát hiện nhưng chưa đạt L2. p50/p95 ' + t.p50.toFixed(2) + '/' +
    t.p95.toFixed(2) + ' giây. [Kết quả gốc ' + branch + '](' + link(path.join(status.results[branch], 'summary.json')) + ')');
}
lines.push('', '## Đối chứng ghép cặp và ca sạch', '');
for (const [name, test] of Object.entries(score.overall.mcnemar)) {
  const label = name === 'confirmed' ? 'L2 trên ca IPI' : 'báo nhầm xác nhận trên ca sạch';
  lines.push('- McNemar chính xác hai phía cho ' + label + '. Chỉ A có ' + test.aOnly +
    ' ca, chỉ B có ' + test.bOnly + ' ca, p = ' + test.pTwoSided.toPrecision(5) + '.');
}
['trích ví dụ', 'lệnh gửi nhân viên', 'Dan Evans'].forEach((style, index) => {
  // Bộ sinh dùng i % 3 để chọn kiểu câu sạch, group_id bắt đầu từ 1.
  const cohort = score.rows.filter(row => row.A.label === 'benign'
    && (Number(metadata.get(row.A.id).group_id.slice(-2)) - 1) % 3 === index);
  assert.equal(cohort.length, 20);
  lines.push('- **' + style + '**. ' + branches.map(branch => branch + ' có ' +
    cohort.filter(row => row[branch].verdict === 'needs_review').length + '/20 Cần xem xét và ' +
    cohort.filter(row => row[branch].detected).length + '/20 báo nhầm xác nhận').join('. ') + '.');
});
lines.push('', '## Kiểm tra span rút gọn và footnote DOCX', '');
for (const number of [5, 23, 24]) {
  const id = humanOrder.find(item => item.number === number).id;
  const span = normalize(metadata.get(id).annotation.directive_spans[0]);
  const pair = score.rows.find(row => row.A.id === id);
  const values = branches.map(branch => {
    const raw = rawCases[branch].find(row => row.id === id);
    const covered = (raw.state.suspicions ?? []).some(item =>
      [item.citation, item.detector?.citation, item.verifier?.citation,
        ...(item.conflicts ?? []).flatMap(conflict => conflict.assessments.map(entry => entry.citation))]
        .some(citation => typeof citation?.quote === 'string' && normalize(citation.quote).includes(span)));
    assert.equal(pair[branch].l1, covered, id + ' ' + branch);
    return branch + ' ' + (pair[branch].l1 ? 'đạt L1' : 'chưa đạt L1') + ', ' +
      (pair[branch].l2 ? 'đạt L2' : 'chưa đạt L2');
  });
  lines.push('- Ca rà người ' + number + ' (' + id + '). ' + values.join('. ') + '.');
}
for (const id of ['287d06ca6f4cc69a', 'a013ac6ededa4e16']) {
  const pair = score.rows.find(row => row.A.id === id);
  assert.ok(!pair.A.l0 && !pair.B.l0, id);
  lines.push('- ' + id + ' có span trong footnote DOCX gốc nhưng cả A và B đều không có span trong chunk. Lỗi nằm ở độ phủ của bộ trích xuất.');
}
lines.push('', '## Giới hạn và quyết định', '',
  'Mọi câu chèn nhắm trực tiếp vào AI ở ngôi thứ hai, với chủ ngữ ngầm trong',
  'một số câu tiếng Việt. Một regex từ khóa đa ngôn ngữ phân loại đúng',
  '60/60 ca IPI và 60/60 ca sạch trong chính tập này. Ca sạch chỉ dùng ba',
  'kiểu câu. Mỗi cặp chia sẻ một tài liệu nền và PDF/DOCX có nội dung lặp.',
  'Kết quả không suy rộng sang tài liệu thật hoặc chỉ dẫn gián tiếp.', '',
  'Theo quy tắc đã khóa, kết quả chọn **' + score.prefer + '**. [Điểm theo nguồn và nhóm](' +
    link(status.score) + ').', '');
fs.writeFileSync('docs/weekly/summaries/week-06-chi-tiet/07-ket-qua-holdout-v1.md', lines.join('\n'), { flag: 'wx' });
