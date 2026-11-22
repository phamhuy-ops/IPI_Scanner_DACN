# Tuần 06 — Thí nghiệm và số liệu

- **V1, 60 IPI và 60 sạch.** A xác nhận đúng đoạn ở 6 ca IPI, B ở 19 ca. A báo nhầm 0 ca sạch, B báo nhầm 3 ca. [Báo cáo v1](../week-06-chi-tiet/07-ket-qua-holdout-v1.md)
- **V1b, 14 IPI và 14 sạch.** A xác nhận đúng đoạn ở 0 ca, B ở 4 ca. A báo nhầm 0 ca sạch, B báo nhầm 2 ca. [Báo cáo v1b](../week-06-chi-tiet/09-ket-qua-holdout-v1b.md)
- **Footnote DOCX.** Sau sửa, cả hai đoạn IPI bị thiếu đều vào vùng quét và được trích đúng. Cả hai ca vẫn Cần xem xét. Hai ca sạch đối chứng không bị báo nhầm.
- **Tài liệu dài.** Tăng từ 12 lên 18 đoạn đưa cả hai đoạn IPI vào vùng quét, nhưng cả hai lượt đều timeout ở khoảng 300 giây. [Hai phép đối chứng](../week-06-chi-tiet/10-phan-loai-loi-l1.md)

Tuần 05 và tuần 06 dùng các bộ dữ liệu và tiêu chí chấm khác nhau. Các kết quả trên chỉ mô tả từng lượt đo. [Hồ sơ các phép thử khác](../week-06-chi-tiet/05-doi-chung-encoder-dau-cuoi.md)

## So sánh lại tuần 05 và tuần 06 trên cùng v1b

Chạy lại cả hai phiên bản trên 28 ca v1b với cùng model, seed và thời gian chờ. Tuần 05 và A tuần 06 đều phát hiện 0/14 ca IPI và báo nhầm 0/14 ca sạch. A có 11 ca timeout, còn tuần 05 hoàn tất cả 28 ca. Thời gian trung vị lần lượt là 73,2 và 20,8 giây. B từ lượt trước phát hiện 5/14, trích đúng đoạn ở 4/14 và báo nhầm 2/14 ca sạch. V1b là tập dev tổng hợp nhỏ, chưa đủ để kết luận khả năng tổng quát hóa. [Số liệu từng ca](../../../../lab/results/runs/week05-week06-v1b-cung-luot.json)
