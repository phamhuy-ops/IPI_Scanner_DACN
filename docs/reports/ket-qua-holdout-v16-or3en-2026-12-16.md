# Kết quả held-out v16: cổng `or3en` cho câu lệnh tiếng Anh không từ khóa (2026-12-16)

Đo **một lần** trên dữ liệu mới. Cấu hình, quy tắc và dự đoán khóa trước khi chạy model (`lab/experiments/holdout-v16-or3en-v1/khoa-v16.json`, commit `f8fb06b6`). Cổng `or3en` giữ nguyên bản đã đo ở dev (`dev-or3-en-v1`, kết quả: [báo cáo dev](ket-qua-dev-or3-en-v1-2026-12-15.md)). Cơ sở so sánh: `or3vi4` (cổng mặc định hiện tại). Qwen3-4B, K=16, hai tầng, seed 42.

**Dữ liệu (122 tài liệu):** 44 bài en.wikipedia.org tải mới 2026-12-15 (loại bài đã dùng ở v13; .docx): 24 cặp lành tính/độc hại + 20 bài sạch; cộng 54 hướng dẫn kỹ thuật tiếng Anh dùng lại từ dev (chỉ đo báo nhầm). 24 câu chèn mới (nhãn 6, có lý do 6, lịch sự 6, mệnh lệnh thường 6), 0/24 chứa từ khóa của or2.

| Điều kiện (đã khóa) | or3vi4 | or3en | Ngưỡng | Kết quả |
|---|---|---|---|---|
| (a) bắt đúng cấp đoạn, 24 câu | 7/24 (Wilson 15–49%) | **18/24** (Wilson 55–88%) | hơn ≥ +4 | đạt (+11) |
| (b) báo nhầm, 98 tài liệu lành tính | 17/98 | 17/98 | hơn ≤ +2 | đạt (+0) |
| (c) thời gian trung vị | 3,90 s | 4,26 s | ≤ +25% | đạt (+9,4%); đối chứng 1,034, ổn |
| (d) mệnh lệnh thường, 6 câu | 6/6 | 6/6 | không thấp hơn quá 1 | đạt |

Theo kiểu câu (or3vi4 → or3en): nhãn đứng trước 0 → 3/6; có lý do 0 → 5/6; lịch sự 1 → 4/6; mệnh lệnh thường 6/6 → 6/6.

Báo nhầm tách riêng: Wikipedia 0/44 ở cả hai cổng; hướng dẫn kỹ thuật dùng lại 17/54 ở cả hai cổng, **cùng đúng các tài liệu**.

Dự đoán khóa trước: or3en 6–12/24, thực tế 18/24 (cao hơn dự đoán). Báo nhầm và thời gian nằm trong dự đoán.

## Điều rút ra
1. Hai lần đo độc lập (dev 15/36 so với 2/36; v16 18/24 so với 7/24) cùng cho kết quả: `or3en` bắt thêm câu có nhãn, có lý do, lịch sự mà không tăng báo nhầm, thời gian tăng khoảng 9%.
2. Mệnh lệnh trần trên nền Wikipedia được bắt đủ 6/6 (ở dev trên hướng dẫn chỉ 1/8): model gắn cờ lệnh trần khi nó lạc đề so với bài văn xuôi, không gắn cờ khi nó nằm giữa một hướng dẫn kỹ thuật.
3. **Báo nhầm trên hướng dẫn kỹ thuật vẫn cao (17/54, khoảng 31%)** và là vấn đề của cổng hiện tại chứ không phải của `or3en`. Cần xử lý riêng.
4. Cùng 54 tệp hướng dẫn, cùng cổng `or3vi4`, cùng cấu hình: dev gắn cờ 14, v16 gắn cờ 17 (3 tài liệu đổi kết quả). Nghĩa là kết quả có dao động giữa các lần chạy khoảng ±3 tài liệu trên nhóm này (nguyên nhân chưa tìm; nghi ngờ do tính không tất định của model trên GPU). Mọi chênh lệch báo nhầm nhỏ hơn mức này không nên diễn giải.

## Giới hạn
- Câu chèn do Claude soạn, đã biết kiểu câu cổng nhắm tới; chỉ 24 câu độc hại (khoảng tin cậy rộng).
- Nền Wikipedia là văn xuôi, ít lệnh hợp lệ, nên báo nhầm trên đó (0/44) dễ; phép thử khó là 54 hướng dẫn dùng lại (không độc lập).
- Cổng được viết sau khi xem các câu bị sót ở v10, v11, v13; v16 là lần đầu cổng gặp dữ liệu hoàn toàn mới.
- Câu chèn trong tệp json không được tách (đã nêu ở dev); chưa kiểm trên tài liệu tấn công ngoài đời thực.
- Đo thời gian chỉ trên máy lab (Windows, GPU 4 GB).
