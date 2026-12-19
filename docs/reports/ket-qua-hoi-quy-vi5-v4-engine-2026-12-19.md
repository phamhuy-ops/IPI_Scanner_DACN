# Hồi quy or3vi5 + lọc mã v4 bằng mã ứng dụng (2026-12-19)
71 tài liệu v10–v13 có tập câu hỏi đổi (33 độc hại, 38 lành tính), chạy cấu hình cũ và mới trên cùng một máy chủ Ollama (`lab/experiments/hoi-quy-vi5-v4/`).

| | Cũ (or3en, v3) | Mới (or3vi5, v4) |
|---|---|---|
| Bắt đúng | 15/33 | **26/33** |
| Báo nhầm | 7/38 | **3/38** |

Theo tập: v10 bắt 8 → 8, báo nhầm 0 → 0; v11 bắt 7 → 7, báo nhầm 7 → 3; v12 bắt 0 → 11. Đạt điều kiện đã khóa (bắt đúng không giảm, báo nhầm không tăng). Đây là hồi quy trên dữ liệu đã xem, không phải bằng chứng độc lập.
