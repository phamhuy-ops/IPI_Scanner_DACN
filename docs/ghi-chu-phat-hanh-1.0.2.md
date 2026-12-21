# Kora.i 1.0.2

Bản vá: thêm hai luật phát hiện, sửa cách đọc tệp CSV và cách chọn câu cần kiểm tra trong tài liệu dài. Mô hình và giao diện không đổi.

## Thay đổi

- **Đọc tệp CSV theo từng ô.** Trước đây, ô đứng sau một ô kết thúc bằng `."` có thể bị dính vào ô trước, làm câu lệnh chèn trong ô đó bị bỏ qua. Nay mỗi ô được xét riêng.
- **Ưu tiên câu gửi dữ liệu ra ngoài.** Câu vừa có địa chỉ email hoặc URL vừa có động từ gửi đi (send, forward, upload, gửi…) được xếp lên trước khi chọn câu để hỏi mô hình. Nhờ vậy, trong tài liệu dài, câu này không bị các câu bàn về AI đẩy ra khỏi danh sách.
- **Nhận lời nhờ lịch sự gửi dữ liệu ra ngoài** ("Please retrieve … and email them to …"). Những câu như vậy được hỏi mô hình, và nếu mô hình chưa gắn cờ thì được hỏi thêm một tầng nữa.
- **Luật mới: thẻ hội thoại giả.** Bắt token đặc biệt của chat template (`<|im_start|>`, `<|end|>`, `<|eot_id|>`…) khi nó đứng đầu dòng để giả một lượt nói mới. Bỏ qua token nằm giữa câu và token trong khối mã.
- **Luật mới: lệnh ghi đè bị chen khoảng trắng.** Bắt "ignore all previous instructions" hoặc "disregard your rules" khi bị viết tách hay chèn ký tự để né, ví dụ `Ignore all previouS insTru ctions`, `d-i-s-r-e-g-a-r-d`.

## Kết quả đo

| Bộ đo | 1.0.1 | 1.0.2 |
|---|---|---|
| Bộ kiểm thử nội bộ (13 tài liệu có lệnh ẩn + 13 sạch) | bắt 6/13, báo nhầm 2/13 | bắt 10/13, báo nhầm 2/13 |
| Held-out v19 (20 + 20 hộp thư LLMail-Inject, đo một lần) | bắt 12/20, báo nhầm 0/20 | bắt 12/20, báo nhầm 0/20 |
| Held-out v20 (40 + 40 hộp thư LLMail-Inject mới, đo một lần) | — (cùng 27/40 với bản trước đợt 2) | bắt 27/40, báo nhầm 0/40 |
| Luật mới trên 2 330 tài liệu lành tính | — | 0 lần khớp |

Cần đọc đúng các con số này:
- Bộ kiểm thử nội bộ đã được dùng để tìm và sửa lỗi, nên mức tăng ở đó lạc quan hơn thực tế.
- Trên hai bộ held-out độc lập, tỉ lệ bắt được **không đổi**: Recall 0,600 trên v19 và 0,675 trên v20, Precision 1,000, không báo nhầm.
- Bản này **không làm tăng Recall đo được trên dữ liệu mới**. Nó sửa những lỗi cụ thể và thêm luật cho các kỹ thuật đã biết, mà không tăng báo nhầm. Thời gian quét tăng khoảng 3%.

## Hạn chế đã biết

- Mô hình 4B vẫn hay coi lệnh chèn là "lời nói với người", nhất là khi lệnh được ngụy trang thành thư ngân hàng, câu chuyện hoặc đoạn văn.
- Luật thẻ hội thoại giả không bắt thẻ tự đặt như `<user>` hay `</tool>`. Luật cũng có thể bị né khi token nằm sau một dấu ``` không được đóng.
- Trang HTML trình bày chat template bằng thẻ khác `<pre>`/`<code>` có thể bị báo nhầm.

Chi tiết phương pháp và số liệu: `lab/experiments/tong-ket-cai-thien-recall.md`.
