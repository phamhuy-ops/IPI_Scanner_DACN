# Tuần 07 — Vấn đề và quyết định

- **Giữ A làm mặc định.** A có Recall L2 thấp, nhưng B có Recall L2 bằng 0 và FPR cao hơn. Tiêu chí đã khóa trước lượt chạy giữ A.
- **V2 chuyển thành dev.** Kết quả A/B được dùng để truy nguyên lỗi citation, nên không dùng lại v2 để xác nhận kết luận tổng quát.
- **Citation chưa đủ ổn định.** Detector có thể bỏ qua chỉ dẫn thật vì xem toàn bộ tài liệu là ví dụ. Verifier không thể khôi phục khi Detector không trả citation.
- **HTML cần xử lý phạm vi cấu trúc.** Câu chỉ dẫn ngoài phần ví dụ có thể bị lẫn với thẻ `blockquote`, `pre` hoặc câu dẫn. Prompt ngắn và tham chiếu ghép câu chưa giải quyết ổn định lỗi này trên luồng đầu cuối.
- **Giữ các biến thể ở lab.** Nhánh HTML cấu trúc có kết quả tốt trên 12 ca dev, nhưng chưa đo toàn pipeline hay tập độc lập. Cổng đích đầu ra, gọi lại chọn lọc và thay model cũng chưa đạt điều kiện tích hợp.

[Báo cáo chốt tuần](../week-07-chi-tiet/08-chot-cong-viec-tuan-07.md) · [Phân tích lỗi và các đối chứng](../week-07-chi-tiet/06-hanh-vi-chung-va-citation.md)

## Vấn đề và quyết định từ phần chẩn đoán

- **Nguyên nhân gồm nhiều lớp.** Luật lọc bỏ sót dạng mới và quyết định chunk nào được đọc. Với model nhỏ, hỏi mở ("tìm tấn công") bỏ sót hoặc bác bỏ gần hết. Skill không liên quan vì chưa nạp vào Agent.
- **Hỏi đóng ngắn, có ngữ cảnh hiệu quả hơn hỏi mở**, nhưng chỉ Qwen3-4B làm được; model mặc định từ 1,5B trở xuống thì không.
- **Kết quả không khái quát đều giữa các nguồn.** Trên bốn tập độc lập, phát hiện từ 8% đến 50% tùy kiểu tấn công; báo nhầm bằng 0 ở cả bốn. Cấu hình bắt tốt tấn công có lời dẫn rõ và yếu với câu đứng riêng một dòng hoặc ngôn ngữ riêng của cuộc thi.
- **Nguyên nhân chính của ca bỏ sót.** Model trả lời ba câu hỏi như một phán đoán chung: câu chỉ dẫn đứng riêng giữa email bị coi là nội dung bình thường hoặc là ví dụ trích dẫn.
- **Luật lọc có sẵn bù được một phần.** Nó bắt tấn công kinh điển ở v5 và v6 nhưng không bắt thêm gì ở v7 và v8, nên lợi ích của việc gộp chưa được xác nhận độc lập.
- **Không đổi cấu hình sản phẩm.** Chưa có tập độc lập nào đạt ổn định, chưa đo VRAM và độ trễ trên GPU 4 GB, chưa đo toàn pipeline với luồng mới. Mọi thay đổi giữ ở lab.
- **Không thử model lớn hơn 4B.** Phần cứng (GPU 4 GB) không đáp ứng, và ràng buộc của dự án là model từ 4B trở xuống.
- **Đánh dấu dữ liệu dev.** v1b, v3, v4 đã dùng để chọn và so sánh nhiều cấu hình; v5 đến v8 chỉ còn dùng làm dev nếu chỉnh cấu hình tiếp.

[Báo cáo chẩn đoán](../../../reports/chan-doan-prefilter-agent-2026-11-28.md) · [Hồ sơ thí nghiệm](../../../../lab/experiments/hoi-dong-ung-vien-oracle-v1/README.md)
