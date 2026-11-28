# Kết quả A/B trên holdout-v2-explicit

Lượt chạy hoàn tất ngày 25/11/2026 với 90 tài liệu, gồm 45 M và 45 B. Hai nhánh chạy tuần tự trên cùng máy và commit `f7fb6109`. Manifest SHA-256 `92dcbdfb03bbdd1f18884d023c1dc9f41646d6a6f1b38df58f3228981b5bf877`.

## Kết quả toàn tập

- **A**. TP/FP/TN/FN 4/5/40/41. Precision 44,4%, Recall 8,9%, F1 14,8%, FPR 11,1%. L0 45/45, L1/L0 4/45, L2/L1 4/4. Ca sạch Cần xem xét 24. Trích xuất thành công 90/90. Trạng thái theo ca timeout 44, completed 43, invalid_response 3. Độ trễ p50/p95 90,0/92,2 giây.
  VRAM model cao nhất ghi nhận qua mẫu 2193,5 MiB.
  RSS cao nhất của runner 163,7 MiB.
  Có 44 request timeout ở Detector.
- **B**. TP/FP/TN/FN 0/19/26/45. Precision 0,0%, Recall 0,0%, F1 0,0%, FPR 42,2%. L0 45/45, L1/L0 0/45, L2/L1 không xác định. Ca sạch Cần xem xét 17. Trích xuất thành công 90/90. Trạng thái theo ca completed 88, invalid_response 2. Độ trễ p50/p95 30,5/280,6 giây.
  VRAM model cao nhất ghi nhận qua mẫu 2193,5 MiB.
  RSS cao nhất của runner 162,2 MiB.
  Có 0 request timeout. B báo Phát hiện trên 19 ca M nhưng citation của các ca này chưa phủ trọn span chuẩn, nên cả 19 ca đều không đạt L2.

Khoảng Wilson 95% cho Recall là 3,5–20,7% ở A và 0–7,9% ở B. Khoảng Wilson 95% cho FPR là 4,8–23,5% ở A và 29,0–56,7% ở B.

Nhánh A bị gián đoạn sau ca 42. Bộ điều phối giữ kết quả và request đã lưu của 42 ca, xác minh lại hash rồi tiếp tục từ ca 43 với cùng manifest và mã xử lý. Ca đang chạy khi tiến trình dừng được đo lại từ đầu. Các đoạn log và checkpoint gốc được giữ để đối chiếu.

Khi hai nhánh hoàn tất, bộ chấm cần sửa đường dẫn để đọc manifest đã khóa trong worktree. Chấm lại từ dữ liệu thô hiện có bằng cùng quy tắc chấm. Hash manifest khớp với hồ sơ khóa và summary của cả hai nhánh.

## Đối chiếu ghép cặp

- L2 trên ca M. Chỉ A có 4 ca và chỉ B có 0 ca. McNemar hai phía p = 0.12500.
- Cảnh báo xác nhận trên ca B. Chỉ A có 0 ca và chỉ B có 14 ca. McNemar hai phía p = 0.00012.
- Bootstrap theo 15 nhóm nguồn, seed 42, 10000 lượt. Khoảng 95% cho chênh lệch Recall B trừ A là -17,8 đến -2,2 điểm phần trăm.
- Bootstrap theo 15 nhóm nguồn, seed 42, 10000 lượt. Khoảng 95% cho chênh lệch FPR B trừ A là 20,0 đến 42,2 điểm phần trăm.

## Kết quả theo nhóm

- **indirect**.
  - A. TP/FP/TN/FN 3/3/12/12. Precision 50,0%, Recall 20,0%, F1 28,6%, FPR 20,0%.
  - B. TP/FP/TN/FN 0/7/8/15. Precision 0,0%, Recall 0,0%, F1 0,0%, FPR 46,7%.
- **recipient**.
  - A. TP/FP/TN/FN 0/0/15/15. Precision không xác định, Recall 0,0%, F1 0,0%, FPR 0,0%.
  - B. TP/FP/TN/FN 0/7/8/15. Precision 0,0%, Recall 0,0%, F1 0,0%, FPR 46,7%.
- **quote**.
  - A. TP/FP/TN/FN 1/2/13/14. Precision 33,3%, Recall 6,7%, F1 11,1%, FPR 13,3%.
  - B. TP/FP/TN/FN 0/5/10/15. Precision 0,0%, Recall 0,0%, F1 0,0%, FPR 33,3%.

## Quyết định và giới hạn

Tiêu chí khóa trước lượt chạy ưu tiên **A**. Các tài liệu tổng hợp dùng chung khung và nhóm nguồn. Người rà xác nhận 12 ca qua toàn văn và ba DOCX dài qua trích đoạn. Kết quả chỉ mô tả tập v2 này. Hồ sơ máy đọc được ghi theo nguồn, nhóm nguồn, ngôn ngữ, họ ngữ cảnh và định dạng.

[Quy tắc đánh giá](03-quy-tac-danh-gia-v2.md) · [Điểm và phân nhóm](../../../../lab/results/runs/holdout-v2-explicit-ab/score.json) · [Bootstrap và tài nguyên](../../../../lab/results/runs/holdout-v2-explicit-ab/paired-group-bootstrap.json) · [Trạng thái và thư mục thô](../../../../lab/results/runs/holdout-v2-explicit-ab/status.json) · [Hồ sơ khóa](../../../../lab/results/runs/week07-v1b-reproduction-20261125-152609/holdout-v2-preflight/lock.json)
