# Tuần 06 — Vấn đề và quyết định

- **Giữ A làm mặc định.** B tìm được nhiều ca đúng hơn, đồng thời báo nhầm nhiều hơn. Các kết quả chưa đạt tiêu chí đã đặt để thay A.
- **Detector dễ bác bỏ đoạn đã tìm đúng.** Trên 70 ca có đoạn IPI trong vùng quét, B định vị đúng 56 ca nhưng chỉ 40 ca có nghi vấn trích đúng đoạn. Bốn trong năm ca sạch bị B báo nhầm là ví dụ bị hiểu thành lệnh thật.
- **Giữ giới hạn 12 đoạn.** Thử nghiệm 18 đoạn tăng độ phủ nhưng cả hai ca dài đều timeout.
- **Dữ liệu còn giới hạn.** V1 và v1b có dấu hiệu dễ đoán nhãn, đã chuyển sang tập phát triển sau khi dùng để chẩn đoán. Bản v2 còn thiếu rà nhãn độc lập sau sửa. Tuần 06 chưa xác nhận Recall 90% trên tập độc lập có độ đa dạng và nhãn đủ tin cậy.

[Phân tích lỗi và quyết định](../week-06-chi-tiet/10-phan-loai-loi-l1.md) · [Báo cáo chốt tuần](../week-06-chi-tiet/12-chot-ket-qua-tuan-06.md)

## Đối chiếu với tuần 05

Trên cùng 28 ca v1b, A tuần 06 và bản tuần 05 đều phát hiện 0/14 ca IPI. A chậm hơn, có 11 ca hết thời gian ở Detector so với 0 ca ở tuần 05. Cải thiện đã kiểm chứng của tuần 06 là độ phủ khi đọc chú thích Word. Cấu trúc trả lời chi tiết hơn của Detector là manh mối cần thử riêng trên cùng ca, cùng model và cùng giới hạn thời gian.
