# Kora.i 1.0.3

Bản vá giao diện, bộ cài và cách đọc PDF. Mô hình AI và các luật lọc giữ nguyên như 1.0.2.

## Thay đổi

- **Số câu bị gắn cờ đếm đúng.** Khi luật lọc và mô hình cùng bắt một câu, danh sách bằng chứng từng đếm thành 2 dù chỉ có 1 chỗ được tô. Giờ câu nằm trọn trong một câu khác không bị đếm lại.
- **Khung đánh dấu bao đúng câu.** Trong cửa sổ xem toàn bộ tài liệu, khung của đoạn đang chọn chỉ bao câu bị gắn cờ, không bao cả đoạn hay cả khối văn bản như trước. Đoạn ẩn vẫn có khung quanh hộp "Đoạn này bị ẩn".
- **Câu bị cắt qua hai trang PDF được đọc trọn.** Trước đây câu nằm vắt từ cuối trang này sang đầu trang sau bị tách làm hai, nên chỉ nửa đầu được kiểm tra và tô. Giờ câu được nối lại và tô ở cả hai trang.
- **Bộ cài báo cập nhật.** Nếu máy đã có Kora.i, màn đầu cho biết bản đang có và bản sẽ cài (cập nhật, cài lại hoặc cài bản cũ hơn). Mô hình AI đã tải và lịch sử quét được giữ nguyên, không cần gỡ bản cũ trước.
- **Sửa số phiên bản trên bộ cài.** Bộ cài 1.0.2 ghi nhầm "Phiên bản 1.0.1" ở dải ảnh bên trái.

## Cập nhật từ 1.0.2

Tải bộ cài mới rồi chạy như bình thường. Màn đầu sẽ hiện "Cập nhật Kora.i" kèm số phiên bản. Bạn không phải tải lại mô hình.

> Kora.i là công cụ hỗ trợ phát hiện rủi ro, không bảo đảm phát hiện mọi dạng tấn công. "Chưa phát hiện" không có nghĩa là tài liệu an toàn.
