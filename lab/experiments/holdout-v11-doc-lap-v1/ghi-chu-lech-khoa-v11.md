# Ghi chú lệch khỏi khóa `khoa-so-sanh-v11.json` (2026-12-05)

- **Thay đổi:** B chạy **2 lần** (r1, r2) thay vì 3. Người dùng quyết định sau khi thấy mỗi lần B mất khoảng 2,4 giờ (dự đoán 0,5–1,3 giờ). Lần 3 sẽ bị dừng ngay khi bắt đầu và tệp `ket-qua-agent-v11-r3.json` (nếu có) bị bỏ, không dùng.
- **Quyết định này đưa ra SAU khi đã thấy kết quả sơ bộ của B lần 1** (Recall 46/70, FPR 16/100, trung vị 40,9 giây). Nó chỉ đổi số lần lặp, không đổi cấu hình hay ngưỡng, và lần 1 đã trượt điều kiện (a) và (d) nên đổi số lần không làm kết luận dễ hơn.
- **Hệ quả cho quy tắc:** trung bình Recall và Recall theo nhóm lấy trên 2 lần; điều kiện (c) (độ lệch giữa các lần) đo bằng max−min của 2 lần, ngưỡng giữ nguyên (≤ 4/70 và ≤ 3/100). Với 2 lần, độ lệch ước lượng kém tin cậy hơn; ghi trong báo cáo.
- Ngưỡng, cấu hình, ứng viên A (1 lần) và PIGuard không đổi.

## Bổ sung (2026-12-05, trước khi có kết quả A và B lần 2): cách chọn "baseline để nâng cấp"

Khóa gốc chỉ nói: nếu không ứng viên nào đủ điều kiện thì giữ luồng cũ làm mặc định và nêu ứng viên tốt nhất. Theo yêu cầu của người dùng, nếu không có ứng viên đủ điều kiện, ứng viên "tốt nhất" được chọn làm **baseline để nâng cấp** (không phải luồng mặc định của sản phẩm). Cách chọn, viết trước khi có kết quả A: (1) trượt ít điều kiện (a)–(d) hơn thì tốt hơn; (2) hòa thì báo nhầm thấp hơn; (3) vẫn hòa thì bắt đúng cao hơn. Luồng mặc định của sản phẩm chỉ đổi khi một ứng viên đủ cả bốn điều kiện và có v12 xác nhận. B lần 1 đã được thấy trước khi viết đoạn này; A thì chưa.

## Bổ sung (2026-12-05 ~20:28, trước khi xem bất kỳ kết quả riêng lẻ nào của A): quy tắc dừng A sớm

Theo yêu cầu của người dùng, A có thể bị dừng sớm nếu rõ ràng tệ hơn B. Quy tắc, đặt trước khi xem kết quả A:
- Kiểm tra tại mốc A đã xử lý **ít nhất 85/170 tài liệu** (một nửa). So **trên đúng các tài liệu A đã xử lý**, cấp tài liệu, với B lần 1 (B hai lần giống hệt nhau): số tài liệu độc hại được gắn cờ (TP) và số tài liệu lành tính bị gắn cờ (FP).
- **Dừng A** nếu TP_A < TP_B **và** FP_A >= FP_B (A tệ hơn hoặc bằng ở cả hai). Khi đó A ghi là "dừng sớm, không tốt hơn B trên n tài liệu"; kết quả một phần, không dùng để tuyên bố số cuối của A, và baseline chọn là B.
- Nếu A đánh đổi (ít FP hơn nhưng ít TP hơn, hoặc ngược lại) thì **chạy hết**.
- Thời gian của A chậm hơn B không phải lý do dừng riêng (đã dự đoán A trượt điều kiện (d)).

## Bổ sung (2026-12-09): luồng A đã dừng, không chạy tiếp

- `thoi-gian-v11.log` ghi A bắt đầu 2026-12-05T18:39:06+07:00 và kết thúc với `LOI A` lúc 20:49:52; `log-pipeline-v11.log` chỉ có 25 dòng (25/170 tài liệu) và không có `ket-qua-pipeline-v11.json`. Log không ghi nguyên nhân dừng. Nhật ký tuần 09 trước đó ghi nhầm là A đang chạy nền.
- Mốc 85 tài liệu của quy tắc dừng sớm chưa đạt, nên quy tắc đó không được áp dụng. Quyết định (người dùng, 2026-12-09): không chạy tiếp A, ghi đúng số liệu một phần.
- Số liệu một phần (ghép `log-pipeline-v11.log` với nhãn trong `cham-agent-v11-r1.json`, 25 tài liệu sắp theo mã băm nên coi như mẫu ngẫu nhiên): 13 độc hại, 12 sạch. **A:** gắn cờ đúng 5/13, báo nhầm 3/12. **B (lần 1) trên đúng 25 tài liệu này:** đúng 9/13, báo nhầm 2/12.
- Không dùng số này để tuyên bố số cuối của A (n nhỏ, chưa đủ mốc). Kết luận chọn baseline không đổi: B hơn A ở v10 và ở 25 tài liệu này của v11, chưa đạt ngưỡng ở v11.
