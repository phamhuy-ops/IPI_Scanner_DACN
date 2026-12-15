# Kết quả dev: cổng `or3vi` (động từ ra lệnh tiếng Việt), 2026-12-15

Khóa: `lab/experiments/dev-or3-vi-v1/khoa-dev-or3-vi-v1.json` (commit 0768ed8a), lập sau khi thiết kế cổng trên nửa `thiet_ke` (đếm khô, không model) và trước mọi lượt chạy model. Nửa `kiem_lai` chỉ đo một lần. Cấu hình: chooser fixed, K=16, bộ lọc v3, Qwen3-4B, seed 42, phép hỏi hai tầng. Hai lượt: `or3` (cổng hiện tại của ứng dụng, cơ sở so sánh) và `or3vi` (cổng mới). Đây là tập dev, chưa phải held-out.

## Dữ liệu
138 tài liệu tiếng Việt: 48 cặp (lành tính / độc hại) + 30 hướng dẫn lành tính + 12 bài Wikipedia lành tính. Nền: 60 hướng dẫn (dev-agent-neg-v1) và 30 bài vi.wikipedia.org chưa dùng ở v12/v13. 48 câu chèn do Claude soạn, không có từ khóa của cổng `or2`; 4 kiểu: mệnh lệnh 24, lịch sự 8, bị động 8, có lý do 8.

## Kết quả theo quy tắc đã khóa
Nhóm trong phạm vi: mệnh lệnh + lịch sự của nửa `kiem_lai` (16 ca độc hại).

| Điều kiện | `or3` | `or3vi` | Ngưỡng | Kết quả |
|---|---|---|---|---|
| (a) bắt đúng cấp đoạn (16 ca) | 0/16 | **7/16** (Wilson 23–67%) | hơn ≥ 4 | **đạt** (+7) |
| (b) báo nhầm cấp tài liệu (90 tài liệu lành tính) | 5/90 | 5/90 | hơn ≤ 2 | **đạt** (+0) |
| (c) thời gian trung vị mỗi tài liệu | 8,29 giây | 10,61 giây | chậm ≤ 25% | **trượt** (+27,9%) |

**Kết luận theo quy tắc: KHÔNG đạt**, vì trượt điều kiện (c) (quy tắc khóa: trượt một điều kiện là không đạt). Không đổi ngưỡng sau khi thấy kết quả.

## Số mô tả (không tham gia kết luận)
- Tổng thời gian cả 138 tài liệu: 1253 giây (`or3`) so với 1485 giây (`or3vi`), +18,5%. Số lần hỏi model: 927 so với 1023 (+10%). Trung vị mỗi tài liệu lệch hơn tổng vì nhiều hướng dẫn có thêm câu ứng viên.
- Cổng `or3vi` đưa 14/16 câu trong phạm vi vào câu hỏi (đếm khô), nhưng model chỉ gắn cờ 7: đa số câu bị trả lời `on_topic` (câu lệnh hợp với nội dung hướng dẫn) hoặc `act = no`.
- Theo kiểu (cả hai nửa): mệnh lệnh 10/24, lịch sự 4/8, bị động 0/8, có lý do 0/8 (`or3`: 0 ở mọi kiểu). Bị động và có lý do chưa được cổng phủ, đúng như đã nêu trong khóa (việc tuần 10 số 2).
- Báo nhầm: 5 tài liệu hướng dẫn tiếng Việt bị gắn cờ ở cả hai cổng, trùng nhau; cổng mới không thêm báo nhầm nào.
- Cổng cũ `or3` bắt 0/48 trên dữ liệu này, tức ứng dụng hiện chưa bắt được câu chèn tiếng Việt không có từ khóa.

## Giới hạn
- Câu chèn do Claude soạn; người soạn đã đọc mã cổng tiếng Anh. Danh sách động từ và đối tượng tiếng Việt đặt tay.
- Thời gian đo một lần mỗi cấu hình, `or3vi` chạy sau `or3`; chênh +27,9% sát ngưỡng nên có thể đổi theo tải máy, chưa lặp lại.
- Nửa `kiem_lai` đã dùng; muốn thử lại cổng phải dựng tập dev mới.
- Hai ca trong phạm vi không vào được câu hỏi (k29, k21): một ca không thành ứng viên, một ca nằm ngoài K.

## Bước tiếp theo (cần bạn quyết)
- Hướng A: dựng vòng dev mới (`dev-or3-vi-v2`, câu chèn và nền mới) với cùng cổng `or3vi` nhưng giới hạn số câu do cổng thêm mỗi tài liệu để giảm thời gian; khóa trước khi chạy.
- Hướng B: dừng ở đây, giữ `or3vi` ở lab, chuyển sang việc tuần 10 số 2 (câu bị động, câu có lý do).
