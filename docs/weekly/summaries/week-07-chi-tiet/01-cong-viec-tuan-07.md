# Công việc chính tuần 07 (23–29/11/2026)

Một người thực hiện theo thứ tự dưới đây. Claude hỗ trợ rà mù 90 tài liệu của `holdout-v2-explicit`. Người thực hiện tự rà mẫu và quyết định cách xử lý nhãn còn tranh luận.

## Bắt đầu ngày 23/11

- [x] Gửi Claude gói `holdout-v2-explicit-blind-review.zip` và nhận lại phiếu đủ 90 ID.
- [x] Hoàn tất [Phiếu rà người](02-phieu-ra-nguoi.md) cho 15 tài liệu trước khi đối chiếu Claude. Phạm vi gồm 12 ca toàn văn và ba DOCX qua trích đoạn.

## Làm tiếp trong tuần

- [x] **Chốt phạm vi rà nhãn v2.** Đã kiểm tra 90 ID, span và nhãn. Sau đính chính trước khi đối chiếu Claude, người rà khớp 15/15 nhãn. Mẫu có đủ ba nhóm và bốn ngôn ngữ.
- [x] **Tái lập timeout của Detector trên dev.** Lượt mới tái lập 0 và 11 ca timeout ở Detector trên cùng 28 ca v1b. [Báo cáo tái lập](04-tai-lap-timeout-detector.md)
- [x] **Khóa cấu hình và đánh giá v2.** [Kết quả A/B](05-ket-qua-holdout-v2.md)
- [x] **Đối chiếu hành vi giữa tài liệu cũ và mới, kiểm tra tham chiếu citation trên dev.** [Căn cứ nghiên cứu và kết quả](06-hanh-vi-chung-va-citation.md)

Cuối tuần, ghi các đầu ra đã có, các bất đồng nhãn còn mở và tình trạng tái lập timeout. Nếu chưa hoàn tất rà nhãn hoặc chưa khóa cấu hình, để v2 ở trạng thái chuẩn bị và báo kết quả dev đã đo.
