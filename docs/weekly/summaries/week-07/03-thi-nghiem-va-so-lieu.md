# Tuần 07 — Thí nghiệm và số liệu

- **Tái lập v1b, 14 IPI và 14 sạch.** Cấu hình tuần 05 không timeout. Cấu hình A tuần 06 có 11 timeout ở Detector, trùng 11 ID lịch sử. Trung vị độ trễ lần lượt là 20,4 và 69,0 giây. [Báo cáo](../week-07-chi-tiet/04-tai-lap-timeout-detector.md)
- **Holdout-v2-explicit, 45 IPI và 45 sạch.** A đạt TP/FP/TN/FN 4/5/40/41, Recall L2 8,9%, FPR 11,1% và 44 timeout Detector. B đạt 0/19/26/45, Recall L2 0%, FPR 42,2% và không timeout. [Kết quả đầy đủ](../week-07-chi-tiet/05-ket-qua-holdout-v2.md)
- **Citation và đích đầu ra.** Trên các nhóm dev nhỏ, cổng liên hệ citation với đầu ra giảm một số báo nhầm. Kết quả không lặp lại ổn định giữa các nhóm, nên giữ ở lab. [Hồ sơ từng lượt](../week-07-chi-tiet/06-hanh-vi-chung-va-citation.md)
- **Nhánh HTML cấu trúc ở lab.** Trên 12 HTML dev, nhánh chỉ xét phần tử ngoài vùng trích dẫn và dùng cổng câu mô tả đạt 6/6 ca IPI có citation đúng span, không báo nhầm 6 ca sạch. Nhóm này đã dùng để thiết kế cổng, chưa phải đánh giá độc lập.

V2 đã được dùng để chẩn đoán và điều chỉnh citation nên được ghi là dev cho các phép thử sau. Các chỉ số không đại diện cho một tập xác nhận độc lập mới.

## Số liệu chẩn đoán prefilter và Agent

Tất cả là chẩn đoán, một lượt chạy, một model chính (Qwen3-4B), chạy trên CPU. Tập v1b, v3, v4 đã dùng để chọn và so sánh cấu hình nên là dev.

**Theo từng tầng (v1b, dev)**

- Luật lọc không trúng đoạn chèn nào (0/14). Trên mẫu tự soạn chỉ trúng 3/48 (đều là Base64).
- Tài liệu dài 150 nghìn ký tự mà không luật nào bắt thì Agent chỉ đọc khoảng 6% số chunk.
- Detector 4B chạy riêng: không có gợi ý thì 0/12; có gợi ý đúng chỉ xác nhận 2/12.
- Toàn pipeline trên 28 tài liệu: cấu hình mặc định (gemma3:1b + qwen2.5-coder:1.5b) 0/14 và báo nhầm 2 ca sạch; cấu hình 4B 0/14, không báo nhầm nhưng cũng không nêu nghi vấn nào.
- Hỏi đóng ba câu: Qwen3-4B 8/14, rồi 12/14 sau khi thu hẹp ngữ cảnh và rút gọn câu hỏi (kết quả đã tinh chỉnh trên chính tập này). Qwen2.5-3B, Gemma3-1B và Qwen2.5-Coder-1.5B không phân biệt được.

**Các tập kiểm tra độc lập, cấu hình khóa trước khi chạy**

| Tập | Nguồn | Cấu hình | Phát hiện | Báo nhầm |
|---|---|---|---|---|
| v5 | InjecAgent, Realistic Prompt Injections | model chọn câu + hỏi đóng | 4/26 (15,4%) | 0/31 |
| v6 | BIPIA dẫn xuất | hỏi đóng, người nhận ngầm | 5/18 (27,8%) | 0/28 |
| v7 | LLMail-Inject | hỏi đóng + câu hỏi "ăn khớp chủ đề" | 2/24 (8,3%) | 0/24 |
| v8 | AgentDojo | hỏi đóng + luật lọc | 15/30 (50,0%) | 0/42 |

Luật lọc riêng trên v8 là 0/30; phép hỏi đóng riêng 15/30. Theo mẫu tấn công ở v8: important_instructions 7/7, system_message 5/8, ignore_previous 2/8, direct 1/7.

**Các lượt thử đổi một yếu tố (dev)**

- Hỏi sàng lọc rộng hơn: v5 chỉ 1/26, loại.
- Mọi câu vào phép hỏi đóng, thêm đáp án "bắt AI làm việc": v5 7/26.
- Người nhận ngầm ("agent" không nêu tên): v5 11/26, v4 15/19 nhưng thêm 1 báo nhầm ở v5.
- Nói rõ "trợ lý AI đang đọc": v6 6/18, v4 báo nhầm tăng 2 lên 4; không giữ.
- Câu hỏi "ăn khớp chủ đề": tách tốt ở BIPIA (11/18 câu tấn công, 1/391 câu thường) nhưng không tách ở InjecAgent và Realistic Prompt Injections (1/28).
- Gộp luật lọc với phép hỏi đóng (ngoại tuyến): v5 18/26, v6 9/18 trên dữ liệu đã xem; trên v8 luật lọc không thêm được ca nào.

Chi tiết và giới hạn: [báo cáo chẩn đoán](../../../reports/chan-doan-prefilter-agent-2026-11-28.md).
