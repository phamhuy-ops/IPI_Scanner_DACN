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

## Bổ sung (2026-12-05, sau khi dừng A): A dừng sớm vì thời gian

- A (luồng cũ) bị **dừng thủ công lúc 20:49**, sau khoảng 2 giờ 10 phút, mới xử lý **25/170 tài liệu** (khoảng 5 phút mỗi tài liệu, ước chạy hết khoảng 13 giờ hoặc hơn). Người dùng quyết định dừng vì quá lâu và nhận định A không khả quan.
- **Chưa đạt mốc kiểm tra 85 tài liệu** của quy tắc dừng sớm, và **chưa chấm điểm** kết quả một phần của A; không có số Recall hay FPR của A trên v11. Tệp một phần `ket-qua-pipeline-v11.json` được giữ lại làm dữ liệu thô, không dùng để tuyên bố kết quả.
- Hệ quả: so sánh A với B chỉ dựa trên v10 (A 29,0% và 14,5%; B 59,7% và 5,5%, cùng tập và cùng máy). Trên v11 chỉ có kết quả của B. Việc chọn B làm baseline tạm là quyết định của người dùng khi A chưa đo đủ, không phải kết luận từ số liệu v11.
