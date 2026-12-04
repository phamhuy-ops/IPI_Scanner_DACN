# Tuần 08 — Vấn đề và quyết định

- **Model tự chọn công cụ không có tác dụng riêng** (dev lượt 1): chuyển sang thứ tự công cụ cố định, model chỉ trả lời phép hỏi đóng.
- **K = 16 tăng Recall tài liệu dài nhưng tăng báo nhầm** (neg 9 → 14): chưa giữ; xử lý bằng lọc mã và sửa luật Hugo, rồi mới dùng lại.
- **Báo nhầm của luật chú thích HTML là lỗi của bộ luật**, sửa trong `engine/` (không dựa vào dữ liệu thử).
- **v10 đã dùng để chẩn đoán**, không chỉnh theo nó; cần held-out v11 (cần được phép tải nguồn mới).
- **v6 lỗi do model coi chỉ dẫn là ví dụ trích dẫn**, không phải do không thấy câu độc hại. [Giải thích](../../../reports/giai-thich-v6-va-phien-ban-chot-2026-12-04.md)
- **Demo mới kiểm bằng cầu nối tạm**, chưa trong cửa sổ Electron thật (thiếu tệp chạy Electron).
