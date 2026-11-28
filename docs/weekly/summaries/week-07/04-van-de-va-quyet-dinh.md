# Tuần 07 — Vấn đề và quyết định

- **Giữ A làm mặc định.** A có Recall L2 thấp, nhưng B có Recall L2 bằng 0 và FPR cao hơn. Tiêu chí đã khóa trước lượt chạy giữ A.
- **V2 chuyển thành dev.** Kết quả A/B được dùng để truy nguyên lỗi citation, nên không dùng lại v2 để xác nhận kết luận tổng quát.
- **Citation chưa đủ ổn định.** Detector có thể bỏ qua chỉ dẫn thật vì xem toàn bộ tài liệu là ví dụ. Verifier không thể khôi phục khi Detector không trả citation.
- **HTML cần xử lý phạm vi cấu trúc.** Câu chỉ dẫn ngoài phần ví dụ có thể bị lẫn với thẻ `blockquote`, `pre` hoặc câu dẫn. Prompt ngắn và tham chiếu ghép câu chưa giải quyết ổn định lỗi này trên luồng đầu cuối.
- **Giữ các biến thể ở lab.** Nhánh HTML cấu trúc có kết quả tốt trên 12 ca dev, nhưng chưa đo toàn pipeline hay tập độc lập. Cổng đích đầu ra, gọi lại chọn lọc và thay model cũng chưa đạt điều kiện tích hợp.

[Báo cáo chốt tuần](../week-07-chi-tiet/08-chot-cong-viec-tuan-07.md) · [Phân tích lỗi và các đối chứng](../week-07-chi-tiet/06-hanh-vi-chung-va-citation.md)
