# Tuần 07 — Việc chuyển tiếp

Giữ A, giới hạn 12 chunk và cấu hình sản phẩm hiện tại. Các thay đổi citation và HTML tiếp tục ở lab đến khi có tập HTML mới được rà nhãn độc lập, gom nhóm gần trùng và khóa trước lượt đo.

Lượt tiếp theo cần đo toàn pipeline, gồm trích xuất, chọn chunk, citation, L2, FPR, Cần xem xét, timeout, độ trễ và tài nguyên. Các thử nghiệm prompt cần giữ ngắn để phù hợp model 4B.

[Ca chưa rõ người nhận](../week-07-chi-tiet/07-phieu-ra-nhom-moi.md) · [Danh sách việc và trạng thái](../week-07-chi-tiet/01-cong-viec-tuan-07.md)

## Việc tiếp theo từ phần chẩn đoán

1. v6 (BIPIA dẫn xuất) đã chạy: 27,8%. Đã chẩn đoán, thử bối cảnh "AI đang đọc" (không giữ), câu hỏi "ăn khớp chủ đề" (không khái quát: v7 2/24) và kết hợp luật lọc với phép hỏi đóng (tốt trên dev: v5 69%, v6 50%). v8 đã chạy (50,0%, FPR 0/42). Việc tiếp: chẩn đoán bằng model lớn hơn trên GPU (lệnh trong README thí nghiệm) với v6 và v7, nơi model 4B yếu nhất; chỉ tích hợp sau khi có kết quả ổn định trên nhiều nguồn.
2. Đã thử người nhận ngầm (lượt 3, dev). Việc tiếp: sửa cách tách câu cho tài liệu JSON một dòng và giảm báo nhầm ghi chú bình thường, mỗi lượt một thay đổi.
3. Đo cấu hình tốt nhất trên máy có GPU để lấy độ trễ và VRAM thật, kể cả với tài liệu dài.
4. Thử bổ sung đối chứng khó nhắc tới AI trong tập lành tính.
5. Chỉ tích hợp vào pipeline (prefilter, Detector, Verifier) sau khi có kết quả độc lập đạt và đo toàn pipeline.

Giữ prompt ngắn vì Qwen3-4B xử lý prompt dài kém.
