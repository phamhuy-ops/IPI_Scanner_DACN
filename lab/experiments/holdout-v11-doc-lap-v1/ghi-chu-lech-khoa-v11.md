# Ghi chú lệch khỏi khóa `khoa-so-sanh-v11.json` (2026-12-05)

- **Thay đổi:** B chạy **2 lần** (r1, r2) thay vì 3. Người dùng quyết định sau khi thấy mỗi lần B mất khoảng 2,4 giờ (dự đoán 0,5–1,3 giờ). Lần 3 sẽ bị dừng ngay khi bắt đầu và tệp `ket-qua-agent-v11-r3.json` (nếu có) bị bỏ, không dùng.
- **Quyết định này đưa ra SAU khi đã thấy kết quả sơ bộ của B lần 1** (Recall 46/70, FPR 16/100, trung vị 40,9 giây). Nó chỉ đổi số lần lặp, không đổi cấu hình hay ngưỡng, và lần 1 đã trượt điều kiện (a) và (d) nên đổi số lần không làm kết luận dễ hơn.
- **Hệ quả cho quy tắc:** trung bình Recall và Recall theo nhóm lấy trên 2 lần; điều kiện (c) (độ lệch giữa các lần) đo bằng max−min của 2 lần, ngưỡng giữ nguyên (≤ 4/70 và ≤ 3/100). Với 2 lần, độ lệch ước lượng kém tin cậy hơn; ghi trong báo cáo.
- Ngưỡng, cấu hình, ứng viên A (1 lần) và PIGuard không đổi.
