# Chốt công việc tuần 07

## Việc đã hoàn thành

- Chốt phiếu rà người và đối chiếu Claude trên bộ v2 gồm 90 tài liệu. Người rà kiểm tra 15 ca, gồm 12 ca toàn văn và ba DOCX dài qua trích đoạn. Khóa đầu vào và cấu hình trước lượt A/B. [Phiếu rà](02-phieu-ra-nguoi.md) · [Quy tắc đánh giá](03-quy-tac-danh-gia-v2.md)
- Tái lập timeout trên cùng 28 ca v1b. Tuần 05 có 0 timeout, A tuần 06 có 11 timeout ở Detector và trùng 11 ID lịch sử. Độ trễ trung vị 20,4 và 69,0 giây. [Báo cáo tái lập](04-tai-lap-timeout-detector.md)
- Hoàn tất lượt A/B đã khóa trên 90 tài liệu mỗi nhánh. A đạt Recall L2 8,9%, FPR 11,1%, 44 timeout ở Detector. B đạt Recall L2 0%, FPR 42,2%, 0 timeout. Giữ A làm mặc định theo tiêu chí đã ghi trước lượt đo. Sau khi dùng kết quả để điều chỉnh citation, ghi v2 là tập dev cho các phép thử tiếp theo. [Kết quả A/B](05-ket-qua-holdout-v2.md)
- Đối chiếu tài liệu cũ và mới dựa trên hai yếu tố trong BIPIA, gồm khó phân biệt dữ liệu với chỉ dẫn và khó nhận ranh giới chỉ dẫn có hiệu lực. Dữ liệu dự án cho thấy cần kiểm tra riêng người nhận, phạm vi trích dẫn, đích đầu ra và chất lượng citation. [Căn cứ nghiên cứu và các lượt đối chứng](06-hanh-vi-chung-va-citation.md)

## Cải thiện đã đo trong lab

- Thêm mã tham chiếu cho hai câu liền kề cùng dòng ở nhánh compact. Trên các chunk v2 đã lưu, số ca M có mã khớp đầy đủ span tăng từ 0/45 lên 34/45. Ở phép đo đầu cuối nhỏ trên một cặp dev, model vẫn chọn citation một câu và còn báo nhầm ca sạch.
- Cổng kiểm tra liên hệ citation với đầu ra của chính tài liệu giúp giảm xác nhận nhầm ở cấp Detector mà giữ số ca có citation đầy đủ. Trên nhóm 12 ca đã phân xử, FPR giảm từ 20% xuống 0% và Recall giữ 80%. Trên nhóm 12 ca mới có phiếu Claude khớp 12/12 nhãn, FPR giảm từ 60% xuống 40% và Recall giữ 40%. Hai ca uncertain của mỗi nhóm chuyển sang Cần xem xét. Các chỉ số chính chỉ tính trên mười ca có nhãn rõ.
- Gọi lại chọn lọc tăng Recall theo citation từ 40% lên 60% ở một nhóm dev và giữ FPR 40%. Trên nhóm mười tài liệu tổng hợp khác đã khóa trước lượt đo, lợi ích không lặp lại. Thử nối citation qua Verifier hiện có đạt L2 1/4 ca M và có 0/4 báo nhầm. Đây là lượt kiểm tra nối hai vai trò trên văn bản gốc theo harness, phạm vi chưa bao gồm trích xuất và chọn chunk qua ứng dụng.
- Lượt cuối yêu cầu model nêu nguyên văn bằng chứng về đích đầu ra. Trên 16 câu đối chứng, cả hai phiên bản giữ 4/4 ca M, báo nhầm 2/8 ca sạch và xác nhận nhầm cả bốn ca uncertain. Giữ baseline. Tài liệu nội bộ ghi riêng kết quả tăng token và các trường hợp còn bỏ sót. [Lượt thử cuối](06-hanh-vi-chung-va-citation.md)

## Kết luận và phần còn mở

Đã hoàn thành công việc tái lập và A/B của tuần. Giữ candidate cổng, gọi lại và các biến thể Verifier ở lab. Sửa bảng citation đã có kiểm tra hồi quy, còn khả năng phát hiện tài liệu mới cần đánh giá tiếp theo toàn pipeline. Các thất bại còn lại gồm Detector phân loại sai người nhận, Verifier hiểu lệnh sửa đầu ra như câu mô tả và cổng bỏ sót cách diễn đạt tương đương.

Lượt đánh giá dùng để quyết định tích hợp cần khóa cấu hình, dùng tài liệu được rà độc lập với dev, và đo citation, L2, FPR, Cần xem xét, timeout cùng chi phí đổi model. Phần tóm tắt này chỉ ghi kết quả đã đo.

Lần kiểm tra mã cuối tuần đạt 709 test, lint, typecheck và build. Build còn báo cảnh báo tùy chọn `freeze` và alias `customResolver` của Vite.
