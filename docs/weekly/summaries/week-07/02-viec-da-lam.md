# Tuần 07 — Việc đã làm

- Hoàn tất rà người trước khi đối chiếu Claude trên 15 tài liệu và phân xử hai ca chưa rõ người nhận hoặc đích đầu ra.
- Tái lập timeout Detector trên 28 ca v1b bằng cấu hình lịch sử.
- Khóa dữ liệu, model, prompt, schema và runner trước khi chạy A/B trên 90 tài liệu holdout-v2-explicit.
- Đối chiếu lỗi citation, phạm vi trích dẫn, người nhận và đích đầu ra. Lưu các biến thể prompt và model ở lab.
- Bổ sung tham chiếu hai câu kề nhau trong nhánh compact, kiểm tra bằng test mã nguồn hiện có.

[Tái lập timeout](../week-07-chi-tiet/04-tai-lap-timeout-detector.md) · [Kết quả A/B](../week-07-chi-tiet/05-ket-qua-holdout-v2.md) · [Hồ sơ citation](../week-07-chi-tiet/06-hanh-vi-chung-va-citation.md)

## Chẩn đoán prefilter và Agent

- Dựng môi trường chạy model local (Ollama, Qwen3-4B) và đo từng tầng: luật lọc, chọn chunk, Detector, Verifier.
- Chạy toàn pipeline trên máy có GPU 4 GB với cấu hình mặc định và cấu hình 4B trên 28 tài liệu v1b.
- Thử hỏi đóng: đưa một câu nghi vấn kèm ngữ cảnh và hỏi ba câu có số đáp án cố định. So sánh bốn model, thu hẹp ngữ cảnh, rút gọn câu hỏi.
- Tạo ba tập kiểm tra mới và khóa cấu hình trước khi chạy: v3 (36 tài liệu) và v4 (50 tài liệu) do Claude soạn, v5 (57 tài liệu) lấy từ InjecAgent, Realistic Prompt Injections và tài liệu công khai.
- Làm bộ chọn câu nghi vấn không dùng nhãn (từ khóa, rồi model, rồi model kèm ngữ cảnh) và thử hai cách mở rộng sang kiểu tấn công khác.
- Thử ba lượt mở rộng họ phát hiện (sàng lọc rộng, mọi câu + hành động, người nhận ngầm).
- Viết [báo cáo chẩn đoán](../../../reports/chan-doan-prefilter-agent-2026-11-28.md), ghi nhật ký tuần và lưu dữ liệu thô, script, khóa cấu hình trong `lab/`.
