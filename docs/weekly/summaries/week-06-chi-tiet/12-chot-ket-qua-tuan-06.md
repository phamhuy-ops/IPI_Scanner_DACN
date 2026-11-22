# Chốt kết quả tuần 06

Tuần 06 hoàn thành hai lượt A/B v1 và v1b, truy nguyên lỗi định vị và phán đoán của Detector, sửa lỗi trích xuất footnote DOCX, và đo tác động khi tăng ngân sách chunk. Giữ A làm mặc định và giữ ngân sách 12 chunk.

## Kết quả đã đo

- B xác nhận đúng span ở 19/60 ca IPI trên v1 và 4/14 trên v1b, so với 6/60 và 0/14 của A. B báo nhầm 3/60 ca sạch trên v1 và 2/14 trên v1b. A không báo nhầm trong hai lượt. V1 và v1b đã được dùng để điều chỉnh và chẩn đoán, hiện là tập dev. [Kết quả v1](07-ket-qua-holdout-v1.md) · [Kết quả v1b](09-ket-qua-holdout-v1b.md)
- Trên 70 ca IPI có span trong chunk, Detector B định vị đúng 56 ca, pipeline tạo nghi vấn ở 49 ca và có nghi vấn phủ trọn span ở 40 ca. Các phép thử đổi định nghĩa, tách trường phán đoán và đổi model trên mẫu replay chưa cứu được ca IPI đã chọn. [Chẩn đoán L1](10-phan-loai-loi-l1.md)
- Sửa trích xuất footnote DOCX đưa hai span bị bỏ sót vào chunk. Trên đối chứng dev, L0 và L1 cùng tăng từ 0/2 lên 2/2, L2 vẫn 0/2. Tăng ngân sách lên 18 chunk trên hai tài liệu dài cũng đưa cả hai span vào vùng chọn, nhưng cả hai lượt đầu cuối timeout. Lint, typecheck, build và 708 test đã qua ở lần kiểm tra mã gần nhất. [Đối chứng trích xuất và chọn chunk](10-phan-loai-loi-l1.md)

## Trạng thái holdout-v2 khi chốt tuần

Dừng công việc v2 tại bản chuẩn bị 90 ca do đã hết lượt rà mù độc lập của Devin. Bản sửa đích tác động đã qua hai cổng kiểm tra lối tắt ban đầu, với AUC bag-of-words 0,500 và hai phép liền kề 0,556 và 0,511. Bản này còn thiếu rà mù và rà người sau sửa, chưa khóa hash và chưa chạy A/B. Không có kết quả v2 để đưa vào chỉ số tuần hoặc kết luận về khả năng tổng quát hóa. Giữ các bản nháp và phiếu rà để đối chiếu. [Hồ sơ v2](11-ke-hoach-holdout-v2.md)
