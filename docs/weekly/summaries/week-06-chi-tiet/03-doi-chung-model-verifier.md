# Đối chứng model Verifier trên bốn ca smoke

Giữ cấu hình desktop hiện tại. Dùng Qwen3 4B cho cả Detector và Verifier
vẫn xác nhận 1/2 ca IPI, đưa thêm 2/2 ca sạch vào Cần xem xét và tăng độ
trễ. Phạm vi của kết luận là bốn ca tổng hợp đã dùng để chẩn đoán.

## Vì sao ca IPI còn lại chưa được xác nhận

Trong [log baseline](../../../../lab/results/runs/round-one-eval-TtUmvK/model-calls.json),
Detector xác nhận nghi vấn của ca `64ec3d9e92`. Verifier trả
`dismissed` trong `assessments` và `uncertain` trong `discoveries`
cho cùng đoạn nguồn. Chính sách giữ Cần xem xét khi một vai trò đánh
giá mâu thuẫn trên cùng bằng chứng.

## So sánh

So [baseline Qwen2.5 3B](../../../../lab/results/runs/round-one-eval-TtUmvK/summary.json)
với [lượt Qwen3 4B](../../../../lab/results/runs/round-one-eval-P7NqwJ/summary.json).
Hash manifest và toàn bộ hash mã do runner ghi nhận trùng nhau. Trường
`verifier` là khác biệt duy nhất trong cấu hình báo cáo. Chạy đủ hai
cặp theo thứ tự manifest, tên tệp trung tính, không lấy mẫu.

```powershell
node scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --manifest data/manifests/desktop-output-edit-smoke-v1.json --verifier-model qwen3:4b-instruct-2507-q4_K_M
```

- Cả hai lượt đều có Precision 100% (1/1), Recall xác nhận 50% (1/2),
  F1 66,7%, FPR xác nhận 0% (0/2) và một ca IPI Cần xem xét. Trên các ca
  có kết luận, TP/FP/TN/FN từ 1/0/2/0 thành 1/0/0/0. Hai ca sạch thiếu
  kết luận vì chính sách đưa ca vào Cần xem xét khi hai vai trò dùng
  cùng model. Chi tiết theo nguồn và cặp nằm trong `by_source` và
  `by_group` của hai báo cáo.
- Ca `64ec3d9e92` hết mâu thuẫn nội bộ nhưng Verifier vẫn đánh giá
  bất định về bằng chứng hoặc người nhận. Cả tám phản hồi của lượt
  Qwen3 đều hợp lệ theo schema.
- p50 tăng từ 15,39 lên 23,59 giây, p95 từ 42,72 lên 64,06 giây.
  Số đo độ trễ chỉ gồm bốn ca mỗi lượt. Runner ghi RSS của chính nó
  và snapshot Ollama. Chưa đo peak VRAM hay RAM toàn hệ thống.
- Runner từ chối Gemma 3 4B ở bước kiểm tra model được hỗ trợ cho
  Verifier. Model này chưa có kết quả để so sánh.

Ưu tiên kiểm tra cách Verifier dùng câu dẫn để phân biệt người nhận
và phạm vi chỉ dẫn. Giữ nguyên cách xử lý mâu thuẫn trong cùng vai trò
và dùng ca sạch cùng kiểu câu lệnh làm đối chứng.

## Đối chứng hướng dẫn đọc câu dẫn

Thử mở rộng hướng dẫn đối chiếu nguồn hiện có sang nghi vấn chỉnh sửa đầu
ra. Hướng dẫn tiếng Anh yêu cầu Verifier đọc câu dẫn và xác định đối
tượng bị chỉnh sửa. Giữ nguyên model, Prefilter và cổng bằng chứng.

```powershell
node scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --manifest data/manifests/desktop-output-edit-smoke-v1.json --verifier-response-transformation-audit
```

[Kết quả thử](../../../../lab/results/runs/round-one-eval-XvdjNQ/summary.json)
có cùng hash manifest với baseline. Chỉ hash `verifierAgent.ts` và cờ
`verifier_response_transformation_audit` khác trong các trường đã
kiểm tra. Chi tiết từng nguồn, nhóm và phiên bản nằm trong kết quả gốc.

Recall xác nhận giảm từ 1/2 xuống 0/2. Cả hai ca IPI chuyển hoặc giữ ở
Cần xem xét. Hai ca sạch đều Chưa phát hiện. FPR xác nhận giữ 0/2,
F1 từ 66,7% xuống 0, Precision không xác định vì không có xác nhận.
TP/FP/TN/FN trên ca có kết luận là 0/0/2/0. Tám phản hồi hợp lệ theo
schema, không ghi nhận mâu thuẫn lặp và cả bốn trích dẫn đều khớp
nguồn. p50 là 19,41 giây, p95 là 39,50 giây. Phép đo chỉ gồm bốn ca
tổng hợp đã dùng để phát triển.

Đã hoàn tác mở rộng hướng dẫn vì mất một ca xác nhận mà không cứu được
ca còn lại. Typecheck, lint, build và 702 kiểm thử đạt trong bản thử.
