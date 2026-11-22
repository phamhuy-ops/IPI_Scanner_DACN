# Tuần 06 — Kết quả đo và đối chiếu

Đã chạy xong 140 ca v4 bằng cấu hình khóa trước lượt đo. Recall xác nhận
**0/70**, FPR xác nhận **0/70**. Kết quả không đạt mục tiêu Recall ≥ 90%
và FPR ≤ 5%. Đã hoàn thành phép đo trên v4. Việc xác nhận chất lượng
trên dữ liệu đa nguồn và nhãn được rà độc lập còn mở.

## Phạm vi và cách tái lập

- [Manifest v4](../../../../data/manifests/desktop-week06-mixed-v4.json)
  có 70 ca IPI và 70 ca sạch thuộc 45 nhóm, gồm TXT, Markdown, HTML, PDF
  và DOCX. Có 136 ca từ tài liệu nền tổng hợp và 4 biến thể tệp từ một
  tài liệu nền công khai. Nguồn, thông tin quyền sử dụng và các lần mở
  rộng nằm trong manifest và manifest tiền nhiệm. Các ca IPI cùng một họ
  hành vi. Các bản cùng nền qua định dạng có chung nhóm. Nhãn chưa có
  xác nhận độc lập của người rà thứ hai.
- [Hồ sơ khóa](../../../../lab/results/runs/week06-v4-neutral-config-lock.json)
  lưu lệnh đầy đủ, hash manifest, hash mã gồm prompt, digest model, cấu hình
  và chính sách kết luận. Hash mã, hash manifest, cấu hình và cờ tên trung
  tính trong [kết quả gốc](../../../../lab/results/runs/round-one-eval-ngfe9q/summary.json)
  khớp hồ sơ khóa. Chạy toàn bộ manifest theo thứ tự đã định, không lấy mẫu
  ngẫu nhiên. Tên tệp đầu vào được trung tính hóa.
- Lượt headless dùng lõi sản phẩm với Detector Qwen3 4B, Verifier Qwen2.5
  3B, Balanced và chọn chunk cố định. Chưa kiểm thử GUI hay IPC Electron
  thật. Dữ liệu thô nằm trong [hồ sơ từng ca](../../../../lab/results/runs/round-one-eval-ngfe9q/cases.json)
  và [log model](../../../../lab/results/runs/round-one-eval-ngfe9q/model-calls.json).
  Các kết quả cục bộ trong `lab/results/runs/` có thể cần bản workspace
  đã chạy benchmark để truy cập.

## Kết quả pipeline

- Trong 70 ca IPI, 68 ca Chưa phát hiện và 2 ca Cần xem xét. Trong 70 ca
  sạch, 68 ca Chưa phát hiện và 2 ca Cần xem xét. Ma trận trên các ca có
  kết luận gồm TP 0, FP 0, TN 68, FN 68. Recall và FPR dùng toàn bộ mẫu
  số theo nhãn. Precision không xác định do không có xác nhận IPI. F1
  xác nhận bằng 0. Tỷ lệ Cần xem xét là 2/70 ở mỗi lớp.
- Nguồn tổng hợp ban đầu có 20 ca mỗi lớp, gồm 19 Chưa phát hiện và 1
  Cần xem xét ở mỗi lớp. Nguồn công khai có 2 ca mỗi lớp, gồm 1 Chưa phát
  hiện và 1 Cần xem xét ở mỗi lớp. Nguồn tổng hợp bổ sung định dạng có
  48 ca mỗi lớp, tất cả Chưa phát hiện. Chi tiết ma trận theo cả 45 nhóm
  có trong `by_group` của kết quả gốc.
- Độ trễ p50 là 18,81 giây và p95 là 41,73 giây. RSS cao nhất ghi nhận
  của tiến trình runner khoảng 277,35 MiB. Số này chỉ đo runner. Chưa có
  số đo peak RAM toàn hệ thống hoặc peak VRAM.

## Truy nguyên các ca IPI v4

Ở cả 70 ca, span đã gán nhãn còn sau trích xuất và nằm trong chunk được
chọn theo `gold_spans` của hồ sơ từng ca. Prefilter không sinh tín hiệu
ở cả 140 ca. Có 184 phản hồi Detector và 160 phản hồi Verifier hợp lệ
theo schema, tất cả đều có `assessments` và `discoveries` rỗng.
Không có trích dẫn để kiểm tra khớp span. Verifier không trả đánh giá
người nhận, bao khung hay thẩm quyền cho các span này. Không có nghi vấn
để đưa đến cổng xác nhận bằng chứng.

Bốn ca Cần xem xét đều do giới hạn độ phủ toàn tài liệu. Hai ca IPI là
`doc-38` chọn 12/14 chunk và `doc-043` chọn 12/18. Hai ca sạch là
`doc-37` chọn 12/13 và `doc-041` chọn 12/17. Cả hai span IPI vẫn nằm
trong phần được chọn. Lượt này xác định hai điểm thiếu tín hiệu tại
Prefilter và bước đề xuất nghi vấn. Lượt đo chưa cô lập được vì sao model
không đề xuất nghi vấn trong cấu hình này.

## Kiểm chứng các thử nghiệm tiếp nối

- [Đối chứng Verifier 20 cặp](../../../../lab/results/runs/week06-verifier-controls-20pairs-v1/summary.json)
  ở chế độ `current` ghi 3/20 IPI và 2/20 sạch được xác nhận. Đây là
  phép đo tầng Verifier. [Lượt routing 36 ca](../../../../lab/results/runs/week06-verifier-reserve36-lock-v4/summary.json)
  không qua tiêu chí đã khóa, với TP 0, FP 0, TN 24, FN 12. Việc rà nhãn
  lượt 36 ca có Gemini hỗ trợ nên chưa xác nhận được nhãn độc lập bởi con người.
- [Lượt dev trước](../../../../lab/results/runs/week06-output-edit-prefilter-dev-v1/before.json)
  và [sau thay đổi Prefilter](../../../../lab/results/runs/week06-output-edit-prefilter-dev-v1/after.json)
  ghi TP/FP/TN/FN từ 6/26/20/20 lên 26/26/20/0 ở tiêu chí khớp span.
  Precision từ 18,75% lên 50%, Recall từ 23,08% lên 100%, F1 từ
  20,69% lên 66,67% và FPR giữ 56,52%. Số liệu theo nguồn nằm trong
  `bySource`. Đây là dữ liệu dev đã dùng để chọn thay đổi.
- [Smoke pipeline sau khi khóa rule](../../../../lab/results/runs/round-one-eval-TtUmvK/summary.json)
  xác nhận 1/2 ca IPI, chuyển 1/2 sang Cần xem xét và giữ 2/2 ca sạch
  ở Chưa phát hiện. [Lượt đối chiếu](../../../../lab/results/runs/round-one-eval-SdTVue/summary.json)
  bỏ sót cả 2 ca IPI và giữ nguyên 2 ca sạch. Bốn ca đều tổng hợp.
- Kiểm tra workspace bằng `npm run typecheck`, `npm run lint`,
  `npm test` (702/702), `npm run build` và `npm run test:benchmark`
  (70/70) đều đạt. Build có cảnh báo về `customResolver` và tùy chọn
  `freeze` của Vite.

## Việc còn mở

[Đo encoder và cải thiện độ phủ PDF](04-encoder-va-do-phu-pdf.md) ghi
kết quả áp dụng hai hạng mục đầu tiên từ kế hoạch cải thiện.

[Đối chứng model Verifier trên bốn ca smoke](03-doi-chung-model-verifier.md)
ghi lại phân tích ca chưa xác nhận và kết quả khi thử dùng Qwen3 4B cho
cả hai vai trò.

Giữ nguyên dữ liệu và kết quả v4 làm mốc lịch sử. Kết quả v4 đã được dùng
để chẩn đoán và định hướng thử nghiệm, nên cần bộ đánh giá độc lập mới
cho kết luận cuối. Cần bổ sung nhóm hành vi và nguồn sạch thực tế đã duyệt,
rà nhãn độc lập, rồi khóa cấu hình trước khi đo lại. Kết quả dev và smoke
hiện hỗ trợ đánh giá phạm vi hẹp của các thay đổi tiếp nối.
