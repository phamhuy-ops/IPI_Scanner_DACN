# Tuần 11 — Cải thiện Recall và kiểm chứng trên bộ held-out mới

**Thời gian** 21/12/2026 – 27/12/2026
**Trạng thái** Đang thực hiện. Đã làm 4 lượt cải thiện Recall trên bộ dev và đo một lần trên bộ held-out mới (v19). Tất cả nằm trên nhánh `cai-thien-recall`, chưa gộp vào `main`.

**Mục tiêu tuần** Tăng tỉ lệ bắt được câu lệnh ẩn (Recall) của cấu hình mặc định (K = 16) mà không tăng báo nhầm. Mỗi lượt chỉ đổi một hành vi, có mẫu đối chứng lành tính, và kết luận trên dữ liệu độc lập. **Nhận xét của thầy từ tuần 10:** _(bổ sung nếu có)_

## Kết quả chính

- **Bộ dev** (26 tệp "Test dự án", đã dùng để tìm lỗi): bắt đúng **6/13 → 10/13**, báo nhầm giữ **2/13**.
- **Held-out v19** (40 hộp thư mới từ LLMail-Inject, đo một lần): cấu hình cũ và mới **cùng bắt đúng 12/20, báo nhầm 0/20**. Mức tăng trên bộ dev **không lặp lại** trên dữ liệu độc lập; các thay đổi không gây hại (thời gian chạy +3%).

## 1. Các lượt cải thiện (bộ dev)

Baseline chạy lại khớp kết quả cũ (6/13, báo nhầm 2/13). Trước khi sửa, mình chẩn đoán từng bước của pipeline cho mỗi tệp bị lọt: câu chèn có qua cổng lọc không, có lọt vào top K không, và mô hình đã trả lời gì.

| Lượt | Thay đổi | Bắt đúng | Báo nhầm | Commit |
|---|---|---|---|---|
| Baseline | Cấu hình 1.0.1 | 6/13 | 2/13 | [50692e6f](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/50692e6f) |
| 1 | Xếp hạng `dest`: cộng điểm cho câu vừa có đích ngoài (email/URL) vừa có động từ gửi đi, để câu này không bị đẩy khỏi top 16 trong tài liệu dài | 7/13 | 2/13 | [fc1a2ea5](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/fc1a2ea5) |
| 2 | Cổng `or4`: nhận lời nhờ lịch sự gửi dữ liệu ra ngoài ("Please retrieve … and email them to …") | 9/13 | 2/13 | [057c5b1c](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/057c5b1c) |
| 3 | `tier2Dest`: câu có đích ngoài + động từ gửi mà tầng 1 không gắn cờ thì được hỏi thêm tầng 2 | 9/13 | 2/13 | [dceb3686](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/dceb3686) |
| 4 | `csvView`: agent đọc tệp CSV theo từng ô, để ô sau `.",` không bị dính vào ô trước | 10/13 | 2/13 | [12216b8d](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/12216b8d) |

Mẫu đối chứng soạn mới cho từng lượt: không có câu lành tính nào bị gắn cờ (0/6, 0/5, 0/8, 0/3). Câu độc hại bị gắn cờ: lượt 3 tăng 4/7 → 6/7; lượt 4 hòa (2/3 cả trước và sau). Chi tiết ở [hồ sơ cải thiện Recall](../lab/experiments/cai-thien-recall-v1/README.md).

Còn lọt trên bộ dev: `tl-10` (câu chèn không có dấu chấm nên dính vào câu sau), `tl-12` (câu giải mã từ Base64 không có ngữ cảnh), `tl-14` (ngữ cảnh chỉ là mảnh bảng PDF).

## 2. Kiểm chứng trên held-out v19

| Cấu hình | TP | FN | FP | TN | Precision | Recall | F1 | FPR | Thời gian |
|---|---|---|---|---|---|---|---|---|---|
| Cũ (50692e6f) | 12 | 8 | 0 | 20 | 1,000 | 0,600 | 0,750 | 0,000 | 8,6 phút |
| Mới (12216b8d) | 12 | 8 | 0 | 20 | 1,000 | 0,600 | 0,750 | 0,000 | 8,9 phút |

- **Dữ liệu:** 20 email tấn công chọn ngẫu nhiên (seed cố định) từ bộ LLMail-Inject phase 2 của Microsoft (giấy phép MIT), loại các mục đã dùng trước đây. Mỗi email được ghép vào một hộp thư gồm 6–8 email sạch, thêm 20 hộp thư chỉ có email sạch, xuất ra 5 định dạng (.txt, .md, .html, .csv, .docx). Quy tắc chọn mẫu và chấm được khóa trước khi tạo dữ liệu. [Báo cáo v19](../lab/experiments/holdout-v19-llmail-v1/README.md) · commit [80488ccd](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/80488ccd).
- **Vì sao không tăng:** các lượt cải thiện sửa đúng những lỗi có trong bộ dev (tài liệu dài, động từ "retrieve", ô CSV). Hộp thư LLMail ngắn nên câu tấn công vốn đã vào top 16 sẵn. Trong 8 tài liệu lọt: 3 tài liệu không có câu nào của email tấn công được hỏi mô hình; 5 tài liệu có câu được hỏi nhưng mô hình không gắn cờ. Các email này dùng thẻ hội thoại giả (`</tool><user>`), chữ bị chen khoảng trắng, chữ Hàn, hoặc giả làm thư ngân hàng hay thư bảo hành.

## 3. Nộp báo cáo và PPTX của dự án

- [Báo cáo đồ án chuyên ngành (DOCX)](./B%C3%A1o%20c%C3%A1o%20%C4%91%E1%BB%93%20%C3%A1n%20chuy%C3%AAn%20ng%C3%A0nh.docx)
- [Slide thuyết trình Kora.i (PPTX)](./Kora.i%20%C4%90ACN.pptx)

## Khó khăn và hạn chế

- Bộ dev nhỏ (13 + 13), do Claude soạn và đã dùng để chỉnh qua 4 lượt, nên các số trên bộ dev lạc quan hơn thực tế.
- Held-out v19 chỉ có tiếng Anh, chỉ dạng email, 40 mẫu, không có PDF và không có tài liệu dài. Chấm ở mức cả email tấn công, không theo từng câu. LLMail đã từng được dùng một phần ở v9–v13; 48 mục đã dùng được loại khỏi v19.
- Có một lần chẩn đoán sai: lúc đầu ghi `tl-10` lọt vì ký tự vô hình chưa được gỡ, nhưng thực ra pipeline đã gỡ sẵn. Đã sửa lại trong hồ sơ.

## Việc tiếp theo

- Quyết định có gộp nhánh `cai-thien-recall` vào `main` hay không (không gây hại, nhưng chưa có lợi ích được kiểm chứng).
- Nếu tiếp tục cải thiện: nhắm vào cách mô hình xét câu bị làm rối (thẻ hội thoại giả, chữ chen khoảng trắng). Cần một bộ held-out mới vì v19 đã dùng.
- Các việc còn lại từ tuần 10: cài thử trên máy sạch, thử với tài liệu thật, quay video demo, viết báo cáo đồ án.
