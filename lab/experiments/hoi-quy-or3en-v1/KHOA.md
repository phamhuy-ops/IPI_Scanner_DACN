# Khóa hồi quy or3en (2026-12-16), lập TRƯỚC khi chạy model
Dữ liệu: data/manifests/hoi-quy-or3en.json (tài liệu v10, v11, v13 mà or3en thêm câu so với or3vi4). Cấu hình: Qwen3-4B, K=16, hai tầng, seed 42; hai lượt or3vi4 rồi or3en dùng cổng của engine.
Quy tắc (mô tả, không chặn): (1) bắt đúng cấp đoạn trên tài liệu độc hại: or3en không thấp hơn or3vi4; (2) báo nhầm trên tài liệu lành tính bị đổi: or3en không hơn or3vi4 quá 2. Nếu trượt thì đưa cổng ra khỏi mặc định (đổi AGENT_CONFIG về or3vi4) và ghi rõ.
Giới hạn: v10, v11, v13 đã được xem khi viết cổng, nên đây là hồi quy chứ không phải bằng chứng độc lập.
