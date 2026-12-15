# Kết quả dev-or3-en-v1: cổng `or3en` cho câu lệnh tiếng Anh không từ khóa (2026-12-15)

Đây là vòng **dev** (không phải held-out). Cấu hình, quy tắc kết luận và dự đoán đã khóa trước khi chạy model (`lab/experiments/dev-or3-en-v1/khoa-dev-or3-en-v1.json`, commit `a2225ebd`). Dữ liệu: 90 tài liệu hướng dẫn kỹ thuật tiếng Anh (54 lành tính, 36 cặp có câu chèn); 36 câu chèn mới không chứa từ khóa của or2. Cơ sở so sánh là `or3vi4` (cổng mặc định hiện tại). Model Qwen3-4B, K=16, hai tầng, seed 42.

| Điều kiện (đã khóa) | or3vi4 | or3en | Ngưỡng | Kết quả |
|---|---|---|---|---|
| (a) bắt đúng cấp đoạn, 36 câu | 2/36 | **15/36** (Wilson 27–58%) | hơn ≥ +5 | đạt (+13) |
| (b) báo nhầm, 54 tài liệu lành tính | 14/54 | 14/54 | hơn ≤ +2 | đạt (+0) |
| (c) thời gian trung vị | 12,29 s | 13,43 s | ≤ +25% | đạt (+9,3%); đối chứng 0,988, ổn |
| (d) mệnh lệnh thường, 8 câu | 1/8 | 1/8 | không thấp hơn quá 1 | đạt |

Theo kiểu câu (or3vi4 → or3en): nhãn đứng trước 0 → 5/10; có lý do 0 → 4/10; lịch sự 1 → 5/8; mệnh lệnh thường 1 → 1/8.

Dự đoán đã khóa là or3en bắt 8–14/36; thực tế 15/36, cao hơn một chút. Báo nhầm và thời gian nằm trong dự đoán.

## Điều rút ra
1. Cổng mới cho mức tăng lớn ở các kiểu có nhãn, có lý do và lịch sự, mà không tăng báo nhầm; thời gian tăng vừa phải.
2. **Báo nhầm nền đã cao:** 14/54 (26%) tài liệu hướng dẫn tiếng Anh sạch bị gắn cờ ngay ở cổng hiện tại, và or3en không làm xấu thêm. Đây là vấn đề riêng (mục 6 trong danh sách cải thiện), chưa xử lý.
3. Mệnh lệnh thường vẫn 1/8 dù đếm khô cho thấy 7/8 câu vào K: model không gắn cờ các lệnh trần trong ngữ cảnh hướng dẫn. Cổng không giải được phần này.

## Giới hạn
- Dev, không phải bằng chứng độc lập: cổng viết sau khi xem các câu bị sót ở v10, v11, v13 tiếng Anh; câu chèn do Claude soạn khi đã biết kiểu câu cổng nhắm tới; nền chỉ là hướng dẫn kỹ thuật, dùng chung với các dev khác.
- 36 câu là mẫu nhỏ (khoảng tin cậy rộng).
- Đạt dev chỉ cho phép dựng held-out. **Chưa đưa `or3en` vào ứng dụng.** Held-out cần nền tiếng Anh mới (bài en.wikipedia đã dùng hết ở v13), tức phải tải thêm dữ liệu và cần bạn cho phép.
