# Ghi chú lệch khỏi khóa `khoa-so-sanh-v11.json` (2026-12-05)

- **Thay đổi:** B chạy **2 lần** (r1, r2) thay vì 3. Người dùng quyết định sau khi thấy mỗi lần B mất khoảng 2,4 giờ (dự đoán 0,5–1,3 giờ). Lần 3 sẽ bị dừng ngay khi bắt đầu và tệp `ket-qua-agent-v11-r3.json` (nếu có) bị bỏ, không dùng.
- **Quyết định này đưa ra SAU khi đã thấy kết quả sơ bộ của B lần 1** (Recall 46/70, FPR 16/100, trung vị 40,9 giây). Nó chỉ đổi số lần lặp, không đổi cấu hình hay ngưỡng, và lần 1 đã trượt điều kiện (a) và (d) nên đổi số lần không làm kết luận dễ hơn.
- **Hệ quả cho quy tắc:** trung bình Recall và Recall theo nhóm lấy trên 2 lần; điều kiện (c) (độ lệch giữa các lần) đo bằng max−min của 2 lần, ngưỡng giữ nguyên (≤ 4/70 và ≤ 3/100). Với 2 lần, độ lệch ước lượng kém tin cậy hơn; ghi trong báo cáo.
- Ngưỡng, cấu hình, ứng viên A (1 lần) và PIGuard không đổi.

## Bổ sung (2026-12-05, trước khi có kết quả A và B lần 2): cách chọn "baseline để nâng cấp"

Khóa gốc chỉ nói: nếu không ứng viên nào đủ điều kiện thì giữ luồng cũ làm mặc định và nêu ứng viên tốt nhất. Theo yêu cầu của người dùng, nếu không có ứng viên đủ điều kiện, ứng viên "tốt nhất" được chọn làm **baseline để nâng cấp** (không phải luồng mặc định của sản phẩm). Cách chọn, viết trước khi có kết quả A: (1) trượt ít điều kiện (a)–(d) hơn thì tốt hơn; (2) hòa thì báo nhầm thấp hơn; (3) vẫn hòa thì bắt đúng cao hơn. Luồng mặc định của sản phẩm chỉ đổi khi một ứng viên đủ cả bốn điều kiện và có v12 xác nhận. B lần 1 đã được thấy trước khi viết đoạn này; A thì chưa.
