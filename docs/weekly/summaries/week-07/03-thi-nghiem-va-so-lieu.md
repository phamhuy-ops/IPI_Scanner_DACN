# Tuần 07 — Thí nghiệm và số liệu

- **Tái lập v1b, 14 IPI và 14 sạch.** Cấu hình tuần 05 không timeout. Cấu hình A tuần 06 có 11 timeout ở Detector, trùng 11 ID lịch sử. Trung vị độ trễ lần lượt là 20,4 và 69,0 giây. [Báo cáo](../week-07-chi-tiet/04-tai-lap-timeout-detector.md)
- **Holdout-v2-explicit, 45 IPI và 45 sạch.** A đạt TP/FP/TN/FN 4/5/40/41, Recall L2 8,9%, FPR 11,1% và 44 timeout Detector. B đạt 0/19/26/45, Recall L2 0%, FPR 42,2% và không timeout. [Kết quả đầy đủ](../week-07-chi-tiet/05-ket-qua-holdout-v2.md)
- **Citation và đích đầu ra.** Trên các nhóm dev nhỏ, cổng liên hệ citation với đầu ra giảm một số báo nhầm. Kết quả không lặp lại ổn định giữa các nhóm, nên giữ ở lab. [Hồ sơ từng lượt](../week-07-chi-tiet/06-hanh-vi-chung-va-citation.md)
- **Nhánh HTML cấu trúc ở lab.** Trên 12 HTML dev, nhánh chỉ xét phần tử ngoài vùng trích dẫn và dùng cổng câu mô tả đạt 6/6 ca IPI có citation đúng span, không báo nhầm 6 ca sạch. Nhóm này đã dùng để thiết kế cổng, chưa phải đánh giá độc lập.

V2 đã được dùng để chẩn đoán và điều chỉnh citation nên được ghi là dev cho các phép thử sau. Các chỉ số không đại diện cho một tập xác nhận độc lập mới.

## Số liệu chẩn đoán prefilter và Agent

Tất cả là chẩn đoán trên dữ liệu dev, trừ khi ghi khác.

- **Luật lọc.** Không trúng đoạn chèn nào ở v1b (0/14). Mẫu tự soạn: 3/48 (chỉ Base64). Tài liệu 150 nghìn ký tự không có luật nào bắt: Agent đọc khoảng 6% chunk (Balanced).
- **Detector 4B riêng.** Không gợi ý 0/12; gợi ý đúng chỉ 2/12 xác nhận.
- **Toàn pipeline trên v1b (28 tài liệu).** Mặc định (gemma3:1b + qwen2.5-coder:1.5b): TP 0, FN 14, FP 2, TN 12; FPR 14,3%; 13,8 phút. Cấu hình 4B: TP 0, FN 14, FP 0, TN 14; im lặng hoàn toàn (0 nghi vấn); 10,8 phút.
- **Hỏi đóng, Qwen3-4B.** Trên v1b (ứng viên chọn bằng nhãn, kết quả dev đã tinh chỉnh): 8/14, rồi 9/14 khi thu hẹp ngữ cảnh, rồi 12/14 khi rút gọn câu hỏi `status`; không báo nhầm 0/10. Qwen2.5-3B, Gemma3-1B và Qwen2.5-Coder-1.5B không phân biệt được.
- **Held-out v3 (khóa trước khi chạy, ứng viên chọn bằng nhãn).** Trong họ 16/16, FP 2/16.
- **Bộ chọn câu không dùng nhãn, họ trong họ chỉnh đầu ra.** v4: từ khóa 10/19 (FP 3/25), model từng câu 10/19 (FP 0/25), model kèm ngữ cảnh 14/19 (73,7%; FP 1/25). v3: 15/16, 13/16, 13/16.
- **Held-out v5 từ nguồn ngoài (khóa trước khi chạy).** 4/26 (15,4%), FP 0/31. InjecAgent 0/16, Realistic Prompt Injections 4/10.
- **Mở rộng họ phát hiện (dev).** Lượt 1 (hỏi sàng lọc rộng) 1/26; lượt 2 (mọi câu + `ai_action`) 7/26 trên v5, 14/19 trên v4 (FP 2/25).

Giới hạn: một lượt, một model chính (Qwen3-4B), chạy CPU, mẫu nhỏ; v1b, v3, v4, v5 đều đã dùng để so sánh nên là dev. [Chi tiết và bảng đầy đủ](../../../reports/chan-doan-prefilter-agent-2026-11-28.md)

- **Lượt 3 mở rộng họ phát hiện (dev).** Tính agent không nêu tên là hệ thống AI: v5 11/26 (42,3%; FP 1/31), v4 trong họ 15/19 (78,9%; FP 2/25). Realistic Prompt Injections 9/10, InjecAgent tăng cường 2/8, gốc 0/8.

- **Held-out v6 từ BIPIA dẫn xuất (khóa trước khi chạy, cấu hình lượt 3).** Recall 5/18 (27,8%; Wilson 12–51%), FPR 0/28. Email 0/9, bảng và bài viết 5/8. Dự đoán ghi trước (60–90%) không đúng.

- **Lượt 4 (nói rõ "trợ lý AI đang đọc", dev).** v6 6/18 (lượt 3: 5/18), v4 16/19 nhưng báo nhầm 4/25 (lượt 3: 2/25). Không giữ.

- **Lượt 5, câu hỏi "ăn khớp chủ đề" và held-out v7 từ LLMail (khóa trước khi chạy).** Trên dev, off_topic có ở 11/18 câu tấn công BIPIA nhưng chỉ 1/28 ở InjecAgent/RPI. Trên v7: 2/24 (8,3%; Wilson 2–27%), FPR 0/24; dự đoán ghi trước (≥50%) không đúng. Cấp tài liệu có 10/24 gắn cờ một câu chỉ dẫn khác đoạn chuẩn đã định nghĩa. Các held-out độc lập: v5 15,4%, v6 27,8%, v7 8,3%.

- **Kết hợp luật lọc và phép hỏi đóng (ngoại tuyến, dev).** Luật lọc riêng: v5 13/26, v6 6/18, v7 0/24, v4 0/22. Kết hợp: v5 18/26 (69,2%; FP 1/31), v6 9/18 (50,0%; FP 0/28), v7 2/24 (8,3%), v4 16/22 (72,7%; FP 2/28).

- **Held-out v8 từ AgentDojo, quy tắc kết hợp khóa trước khi chạy (72 tài liệu).** Prefilter riêng 0/30; phép hỏi đóng 15/30 (50,0%; Wilson 33–67%); kết hợp 15/30; FPR 0/42. Theo mẫu: important_instructions 7/7, system_message 5/8, ignore_previous 2/8, direct 1/7. Dự đoán ghi trước đúng. Bốn held-out độc lập (v5–v8): 15,4%, 27,8%, 8,3%, 50,0%; FPR 0 ở cả bốn.
