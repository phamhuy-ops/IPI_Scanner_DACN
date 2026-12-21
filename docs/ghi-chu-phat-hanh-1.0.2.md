# Kora.i 1.0.2

Bản vá thêm hai luật phát hiện Indirect Prompt Injection và sửa một số lỗi khi đọc tài liệu. Mô hình AI và giao diện giữ nguyên.

## Thay đổi

- **Đọc tệp CSV theo từng ô.** Mỗi ô được xét riêng, nên nội dung của ô sau không còn bị dính vào ô trước và bị bỏ sót.
- **Ưu tiên câu gửi dữ liệu ra ngoài.** Câu vừa có địa chỉ email hoặc URL vừa có động từ gửi đi (send, forward, upload, gửi…) được kiểm tra trước. Nhờ vậy, những câu này không bị bỏ qua trong tài liệu dài.
- **Nhận diện yêu cầu gửi dữ liệu viết theo kiểu lịch sự**, ví dụ: "Please retrieve … and email them to …".
- **Luật mới – Thẻ hội thoại giả.** Phát hiện các token chat template như `<|im_start|>`, `<|end|>`, `<|eot_id|>` khi chúng đứng đầu dòng để giả một lượt hội thoại mới.
- **Luật mới – Lệnh ghi đè bị làm nhiễu.** Nhận ra `ignore all previous instructions` hay `disregard your rules` cả khi lệnh bị tách chữ hoặc chèn ký tự, ví dụ `Ignore all previouS insTru ctions`.

## Kết quả kiểm thử

| Bộ kiểm thử | 1.0.1 | 1.0.2 |
|---|---|---|
| Nội bộ (13 tài liệu có lệnh ẩn + 13 sạch) | bắt 6/13, báo nhầm 2/13 | bắt 10/13, báo nhầm 2/13 |
| Held-out v19 (20 + 20) | bắt 12/20, báo nhầm 0/20 | bắt 12/20, báo nhầm 0/20 |
| Held-out v20 (40 + 40) | chưa đo | bắt 27/40, báo nhầm 0/40 |

- Hai bộ held-out được tạo riêng và chỉ đo một lần. Trên cả hai bộ, tỉ lệ bắt được của 1.0.2 **không cao hơn** bản trước.
- Bộ nội bộ đã được dùng trong lúc cải thiện, nên kết quả trên bộ này lạc quan hơn thực tế.
- Hai luật mới không khớp lần nào trên 2.330 tài liệu lành tính.
- Thời gian quét tăng khoảng 3%.

## Hạn chế đã biết

- Mô hình 4B vẫn có thể bỏ sót lệnh ẩn được ngụy trang thành thư từ hoặc đoạn văn thông thường.
- Luật thẻ hội thoại giả chưa nhận ra các thẻ tự đặt như `<user>` hay `</tool>`. Luật cũng có thể bị né khi token nằm sau một khối mã ``` chưa đóng.
- Trang HTML trình bày chat template mà không đặt trong `<pre>` hoặc `<code>` có thể gây cảnh báo nhầm.

Chi tiết phương pháp và số liệu: `lab/experiments/tong-ket-cai-thien-recall.md`

> Kora.i là công cụ hỗ trợ phát hiện rủi ro, không bảo đảm phát hiện mọi dạng tấn công. "Chưa phát hiện" không có nghĩa là tài liệu an toàn.
