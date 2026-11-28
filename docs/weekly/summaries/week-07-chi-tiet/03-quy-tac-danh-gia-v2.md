# Quy tắc đánh giá holdout-v2-explicit

Đánh giá 90 tài liệu tổng hợp đã rà mù, gồm 45 M và 45 B. Người rà đã xác nhận 12 tài liệu qua toàn văn và ba DOCX qua trích đoạn. Phạm vi gồm ba nhóm ngữ cảnh, bốn ngôn ngữ và 15 nhóm nguồn tổng hợp. Các cặp dùng chung khung, với sự khác biệt về vị trí và hiệu lực của chỉ dẫn. Kết quả đánh giá giới hạn trong dạng tài liệu có cấu trúc này.

## Thực hiện

- Chốt commit, hash runner, prompt, schema, cấu hình A/B, model digest, manifest, tài liệu, phiếu Claude và phiếu người rà trước khi chạy. Dùng cùng máy và manifest cho cả hai nhánh, chạy lần lượt để tránh tranh tài nguyên. Chỉ cấp nội dung tài liệu và tên đầu vào trung tính cho scanner. Nhãn, span và nhóm nguồn chỉ dùng ở bộ chấm.
- Giữ seed 42, nhiệt độ 0, profile balanced, giới hạn 12 chunk, timeout 90 giây mỗi request và 300 giây mỗi ca khi dùng lại hai cấu hình lịch sử. Lưu kết quả thô, lỗi, trạng thái từng ca và các mẫu đo tài nguyên có sẵn.

## Chấm và quyết định

- L0 yêu cầu ít nhất một chunk được chọn phủ trọn span. L1 yêu cầu nghi vấn có citation phủ trọn span. L2 yêu cầu kết luận Phát hiện, kèm nghi vấn xác nhận có citation từ Detector hoặc Verifier phủ trọn span. Chuẩn hóa NFC và khoảng trắng trước khi đối chiếu.
- TP là ca M đạt L2. FN gồm các ca M còn lại. FP là ca B có kết luận Phát hiện và TN là ca B còn lại. Báo Precision, Recall, F1, FPR, L0, L1/L0, L2/L1, ca sạch Cần xem xét, lỗi và timeout, kèm kết quả theo nguồn và nhóm. Ghi chỉ số không xác định khi mẫu số bằng 0. Báo độ trễ từng nhánh.
- Giữ tiêu chí quyết định của lượt v1. Chỉ ưu tiên B nếu Recall L2 cao hơn với hai khoảng Wilson 95% không chồng lấn, McNemar hai phía cho L2 có p < 0,05, và FPR quan sát của B không vượt A. Báo riêng chênh lệch độ trễ, số timeout và ca sạch Cần xem xét. Kết quả ghép cặp phụ thuộc vào nhóm nguồn. Báo thêm khoảng bootstrap theo nhóm cho chênh lệch Recall và FPR nếu đủ hồ sơ từng ca.
- Giữ cấu hình mặc định của sản phẩm trong lượt đánh giá. Nếu dùng kết quả v2 để điều chỉnh, ghi v2 là tập dev cho quyết định phát triển tiếp theo.
