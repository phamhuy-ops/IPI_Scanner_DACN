# Dev bộ lọc mã v4 (2026-12-18), ghi trước khi chạy model
Đo: v11 (170 tài liệu) và v12 (70 câu chèn tiếng Việt, kiểm không mất) với cấu hình hiện hành, thay isCodeLineV3 bằng isCodeLineV4 (loc-ma-v4.js).
Đạt để đưa vào ứng dụng khi: v11 báo nhầm <= 15/100; bắt đúng v11 >= 50 và v12 >= 47 (không mất). Đạt trên dev vẫn cần kiểm trên tài liệu chưa xem trước khi kết luận.
Dự đoán: v11 báo nhầm 11-13/100, bắt đúng 50; v12 47.

## Kết quả (2026-12-18)
v11: bắt đúng 50/70 (giữ nguyên), báo nhầm 16 -> 11/100. v12: bắt đúng 47/70, báo nhầm 0/100. Đạt tiêu chí dev. Chưa đưa vào ứng dụng: quy tắc được viết khi đã nhìn báo nhầm v11, cần kiểm trên tài liệu chưa xem.
