# Tuần 07 — Việc chuyển tiếp

Giữ A, giới hạn 12 chunk và cấu hình sản phẩm hiện tại. Các thay đổi citation và HTML tiếp tục ở lab đến khi có tập HTML mới được rà nhãn độc lập, gom nhóm gần trùng và khóa trước lượt đo.

Lượt tiếp theo cần đo toàn pipeline, gồm trích xuất, chọn chunk, citation, L2, FPR, Cần xem xét, timeout, độ trễ và tài nguyên. Các thử nghiệm prompt cần giữ ngắn để phù hợp model 4B.

[Ca chưa rõ người nhận](../week-07-chi-tiet/07-phieu-ra-nhom-moi.md) · [Danh sách việc và trạng thái](../week-07-chi-tiet/01-cong-viec-tuan-07.md)

## Việc tiếp theo từ phần chẩn đoán

1. **Cải thiện ca câu chỉ dẫn đứng riêng một dòng** (như "TODO: …" hoặc chỉ dẫn lẫn trong email), vì đây là chỗ bỏ sót nhiều nhất. Mỗi lượt đổi một yếu tố, chỉ kết luận trên tập kiểm tra mới.
2. **Sửa cách tách câu** cho tài liệu JSON một dòng và giảm báo nhầm ở các ghi chú bình thường nhắc tới AI hoặc hệ thống.
3. **Đo độ trễ và VRAM thật** của cấu hình Qwen3-4B trên GPU 4 GB, kể cả với tài liệu dài hàng trăm câu, để biết có dùng được trong ứng dụng không.
4. **Bổ sung đối chứng lành tính khó** (có nhắc tới AI nhưng không ra lệnh) vào các tập kiểm tra ngoài.
5. **Chỉ tích hợp vào pipeline** (prefilter, Detector, Verifier) sau khi có kết quả độc lập ổn định trên nhiều nguồn và đã đo toàn pipeline.

Giữ prompt ngắn vì Qwen3-4B xử lý prompt dài kém.
