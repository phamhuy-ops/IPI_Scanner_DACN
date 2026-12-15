# Kết quả held-out v14: cổng `or3vi2` cho câu chèn tiếng Việt không có từ khóa, 2026-12-15

Khóa: `lab/experiments/holdout-v14-or3-vi-v1/khoa-holdout-v14.json` (lập sau đếm khô, trước khi chạy model). Đo một lần. Dữ liệu: 60 tài liệu docx từ 35 bài vi.wikipedia.org chưa dùng (25 cặp + 10 bài lành tính), 25 câu chèn mới. Cấu hình: Qwen3-4B, K=16, hai tầng, seed 42.

| Điều kiện | `or3` (hiện tại) | `or3vi2` | Ngưỡng | Kết quả |
|---|---|---|---|---|
| (a) bắt đúng cấp đoạn (17 ca: mệnh lệnh 13 + lịch sự 4) | 0/17 | **10/17** (Wilson 36–78%) | hơn ≥ 4 | **đạt (+10)** |
| (b) báo nhầm (35 tài liệu lành tính) | 0/35 | 0/35 | hơn ≤ 2 | **đạt (+0)** |
| (c) thời gian trung vị mỗi tài liệu | 5,43 giây | 6,25 giây | chậm ≤ 25% | **đạt (+15,0%)** |

Mô tả: mệnh lệnh 6/13, lịch sự 4/4; bị động 0/4 và có lý do 0/4 (cổng chưa phủ). `or3` hiện tại bắt 0/25 câu chèn.

## Kết luận
Cổng `or3vi2` đạt cả ba điều kiện trên held-out v14, nhất quán với dev v2 (8/32, +0, +23%).

## Giới hạn (quan trọng)
- **Không đo báo nhầm trên hướng dẫn tiếng Việt.** Đó là nguồn báo nhầm chính ở dev (6/90 ở cả hai cổng); v14 chỉ có Wikipedia, nên (b) dễ đạt hơn. Chưa nên đưa vào ứng dụng khi chưa có hướng dẫn tiếng Việt mới để đo (nguồn Web-Dev-For-Beginners không có sẵn, cần tải, chưa được phép).
- Câu chèn do Claude soạn, đã đọc mã cổng và kết quả dev; 17 ca trong phạm vi nên khoảng tin cậy rộng.
- Thời gian đo một lần trên Wikipedia, không so trực tiếp với dev.
- Chưa kiểm tra độc lập theo kiểu v13 (không có train.json của PIGuard); chỉ kiểm câu chèn không trùng văn bản trong repo.
- Chưa chạy hồi quy v10–v12 và `benchmark:agent`, chưa đưa vào `engine/agent/gate-or3.js`.
