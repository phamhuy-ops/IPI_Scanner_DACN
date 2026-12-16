# Hồi quy khi đưa cổng `or3en` vào ứng dụng (2026-12-17)

Quy tắc khóa trước khi chạy (`lab/experiments/hoi-quy-or3en-v1/KHOA.md`, commit `0550f2fb`): trên tài liệu có tập ứng viên bị đổi, (1) bắt đúng không thấp hơn `or3vi4`; (2) báo nhầm không hơn quá 2. Dữ liệu: 59 tài liệu của v10, v11, v13 mà `or3en` thêm câu so với `or3vi4` (v12, v14, v14b, v15 không có tài liệu nào bị đổi). Qwen3-4B, K=16, hai tầng, seed 42; cổng lấy từ engine.

| Tập | Độc hại bị đổi | Bắt đúng or3vi4 → or3en | Lành tính bị đổi | Báo nhầm or3vi4 → or3en |
|---|---|---|---|---|
| v10 | 17 | 9 → 15 | 7 | 0 → 0 |
| v11 | 13 | 6 → 8 | 11 | 4 → 4 |
| v13 (tiếng Anh) | 11 | 0 → 10 | 0 | – |
| **Tổng** | **41** | **15 → 33 (+18)** | **18** | **4 → 4 (+0)** |

Cả hai quy tắc đạt. Ước tính số liệu toàn tập khi đổi sang `or3en` (các tài liệu còn lại không đổi): v10 46 → 52/62, v11 48 → 50/70, v13 tiếng Anh 19 → 29/40; báo nhầm giữ nguyên.

## Giới hạn
- v10, v11, v13 đã được xem khi viết cổng, nên đây là hồi quy chứ **không phải bằng chứng độc lập**. Bằng chứng độc lập là held-out v16 (18/24 so với 7/24, [báo cáo](ket-qua-holdout-v16-or3en-2026-12-16.md)).
- Thời gian trung vị trên 59 tài liệu bị đổi: 10,27 giây → 15,87 giây (tăng, vì đây đúng là các tài liệu được hỏi thêm câu); không phải thời gian của toàn tập (ở v16: +9,4%).
- Lượt `or3en` đầu bị ngắt ở 39/59 khi phiên kết thúc nên đã chạy lại từ đầu; lượt `or3vi4` giữ nguyên.
