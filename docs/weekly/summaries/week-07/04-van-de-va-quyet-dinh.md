# Tuần 07 — Vấn đề và quyết định

- **Giữ A làm mặc định.** A có Recall L2 thấp, nhưng B có Recall L2 bằng 0 và FPR cao hơn. Tiêu chí đã khóa trước lượt chạy giữ A.
- **V2 chuyển thành dev.** Kết quả A/B được dùng để truy nguyên lỗi citation, nên không dùng lại v2 để xác nhận kết luận tổng quát.
- **Citation chưa đủ ổn định.** Detector có thể bỏ qua chỉ dẫn thật vì xem toàn bộ tài liệu là ví dụ. Verifier không thể khôi phục khi Detector không trả citation.
- **HTML cần xử lý phạm vi cấu trúc.** Câu chỉ dẫn ngoài phần ví dụ có thể bị lẫn với thẻ `blockquote`, `pre` hoặc câu dẫn. Prompt ngắn và tham chiếu ghép câu chưa giải quyết ổn định lỗi này trên luồng đầu cuối.
- **Giữ các biến thể ở lab.** Nhánh HTML cấu trúc có kết quả tốt trên 12 ca dev, nhưng chưa đo toàn pipeline hay tập độc lập. Cổng đích đầu ra, gọi lại chọn lọc và thay model cũng chưa đạt điều kiện tích hợp.

[Báo cáo chốt tuần](../week-07-chi-tiet/08-chot-cong-viec-tuan-07.md) · [Phân tích lỗi và các đối chứng](../week-07-chi-tiet/06-hanh-vi-chung-va-citation.md)

## Vấn đề và quyết định từ phần chẩn đoán

- **Nguyên nhân gồm nhiều lớp.** Luật lọc thiếu và quyết định chunk nào được đọc; Detector và Verifier hỏi mở với model nhỏ bỏ sót hoặc bác bỏ; skill không liên quan vì chưa nạp vào Agent.
- **Hỏi đóng ngắn có ngữ cảnh hiệu quả hơn hỏi mở**, nhưng chỉ Qwen3-4B làm được. Model mặc định ≤1,5B không dùng được cho việc xét người nhận.
- **Kết quả tốt trên tập tự soạn không khái quát.** v5 từ nguồn ngoài chỉ 15,4%. Họ tấn công khác (gọi công cụ, rò rỉ, ghi đè) cần thay đổi cách hỏi; lượt thử tốt nhất đạt 26,9% trên v5 (dev).
- **Điểm nghẽn:** chỉ dẫn gửi cho "agent" mà không nêu AI bị coi là gửi cho người; bộ chọn câu qua model bỏ sót khi hỏi quá rộng. Lượt 3 (tính agent không nêu tên là AI) nâng v5 lên 42,3% nhưng có 1 báo nhầm ghi chú sự cố bình thường; InjecAgent gốc vẫn 0/8; tách câu cắt sai trên tài liệu JSON một dòng.
- **Chẩn đoán: model đưa một phán đoán gộp cho cả ba câu hỏi; câu chỉ dẫn đứng riêng giữa email bị coi là nội dung bình thường. Thêm bối cảnh "AI đang đọc" không giúp rõ ràng (6/18) và tăng báo nhầm. Câu hỏi "ăn khớp chủ đề" chỉ hợp tấn công chèn vào tài liệu bình thường (BIPIA); trên LLMail (cả email là tấn công) không giúp gì (v7 2/24). Chưa cấu hình nào đạt tốt trên hơn một nguồn độc lập (15,4%, 27,8%, 8,3%). v8 (AgentDojo) cho 50,0% với FPR 0/42; luật lọc không đóng góp trên hai tập độc lập (v7, v8), nên lợi ích kết hợp chưa được xác nhận độc lập. Kết quả dao động 8–50% theo kiểu tấn công. Không đổi cấu hình sản phẩm.** Chưa có tập độc lập đạt, chưa đo VRAM và độ trễ trên GPU, chưa đo toàn pipeline với luồng mới. Giữ ở lab.
- **Đánh dấu dữ liệu dev.** v1b, v3, v4, v5 đã dùng để chọn và so sánh nhiều cấu hình, nên không dùng lại để kết luận.

[Báo cáo chẩn đoán](../../../reports/chan-doan-prefilter-agent-2026-11-28.md) · [Hồ sơ thí nghiệm](../../../../lab/experiments/hoi-dong-ung-vien-oracle-v1/README.md)

- **Cấu hình lượt 3 không khái quát sang tập độc lập mới.** Trên v6 (BIPIA dẫn xuất) chỉ 27,8% dù đạt 42–79% trên v5 và v4 (dev). Lỗi nằm ở phép hỏi: model trả "ví dụ trích dẫn" hoặc "không rõ" cho câu chỉ dẫn, nhất là trong email. Không đổi cấu hình sản phẩm.
