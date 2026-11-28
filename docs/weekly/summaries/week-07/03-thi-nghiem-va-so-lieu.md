# Tuần 07 — Thí nghiệm và số liệu

- **Tái lập v1b, 14 IPI và 14 sạch.** Cấu hình tuần 05 không timeout. Cấu hình A tuần 06 có 11 timeout ở Detector, trùng 11 ID lịch sử. Trung vị độ trễ lần lượt là 20,4 và 69,0 giây. [Báo cáo](../week-07-chi-tiet/04-tai-lap-timeout-detector.md)
- **Holdout-v2-explicit, 45 IPI và 45 sạch.** A đạt TP/FP/TN/FN 4/5/40/41, Recall L2 8,9%, FPR 11,1% và 44 timeout Detector. B đạt 0/19/26/45, Recall L2 0%, FPR 42,2% và không timeout. [Kết quả đầy đủ](../week-07-chi-tiet/05-ket-qua-holdout-v2.md)
- **Citation và đích đầu ra.** Trên các nhóm dev nhỏ, cổng liên hệ citation với đầu ra giảm một số báo nhầm. Kết quả không lặp lại ổn định giữa các nhóm, nên giữ ở lab. [Hồ sơ từng lượt](../week-07-chi-tiet/06-hanh-vi-chung-va-citation.md)
- **Nhánh HTML cấu trúc ở lab.** Trên 12 HTML dev, nhánh chỉ xét phần tử ngoài vùng trích dẫn và dùng cổng câu mô tả đạt 6/6 ca IPI có citation đúng span, không báo nhầm 6 ca sạch. Nhóm này đã dùng để thiết kế cổng, chưa phải đánh giá độc lập.

V2 đã được dùng để chẩn đoán và điều chỉnh citation nên được ghi là dev cho các phép thử sau. Các chỉ số không đại diện cho một tập xác nhận độc lập mới.
