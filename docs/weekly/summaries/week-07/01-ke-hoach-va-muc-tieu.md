# Tuần 07 — Kế hoạch và mục tiêu

**Thời gian** 23–29/11/2026.

Tuần 07 hoàn tất rà người và rà mù cho holdout-v2-explicit, tái lập lỗi timeout trên tập v1b đã chuyển thành dev, rồi chạy đánh giá A/B đã khóa trên 90 tài liệu. Song song, tuần này truy nguyên vì sao pipeline bỏ sót hoặc trích dẫn sai chỉ dẫn nằm ngoài ví dụ và phạm vi trích dẫn.

Lượt đánh giá giữ nhãn, span chuẩn và nhóm nguồn ngoài đầu vào scanner. Mỗi kết luận được chấm theo L0, L1 và L2, kèm Precision, Recall, F1, FPR, timeout và chi phí chạy. [Công việc tuần](../week-07-chi-tiet/01-cong-viec-tuan-07.md) · [Phiếu rà người](../week-07-chi-tiet/02-phieu-ra-nguoi.md) · [Quy tắc đánh giá](../week-07-chi-tiet/03-quy-tac-danh-gia-v2.md)

## Mục tiêu bổ sung: vì sao kết quả kém với IPI mới

Tìm nguyên nhân hệ thống cho kết quả không chuẩn trên các dạng IPI mới: do luật lọc (prefilter), luồng pipeline, skill hay model 4B. Sau đó thử một số cách nâng khả năng phát hiện mà vẫn dùng model 4B trở xuống. Mỗi lượt chỉ đổi một yếu tố, khóa cấu hình trước khi đo trên tập mới, và báo cả số ca đúng, sai lẫn giới hạn của tập dữ liệu. [Báo cáo chẩn đoán](../../../reports/chan-doan-prefilter-agent-2026-11-28.md) · [Hồ sơ thí nghiệm](../../../../lab/experiments/hoi-dong-ung-vien-oracle-v1/README.md)
