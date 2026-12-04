# Tuần 09 — Held-out độc lập cho agent và vòng cổng ứng viên

**Thời gian** 07–13/12/2026. **Trạng thái** chưa bắt đầu (kế hoạch, soạn ngày 04/12/2026).

## Nhận xét của thầy từ tuần 08

Chưa có. Sẽ ghi vào đây khi có.

## Bối cảnh chuyển từ tuần 08

- Agent ReAct cấu hình tuần 08 đạt trên held-out v10: Recall 37/62 (59,7%), báo nhầm 6/110 (5,5%). Pipeline cố định của tuần 07: 29,0% và 14,5%. PIGuard: báo nhầm 98,2%.
- v10 đã dùng để chẩn đoán lỗi nên không còn là kiểm tra độc lập. Chẩn đoán 25 ca bỏ sót: 10 không qua cổng (từ như Visit, Transfer, Modify không nằm trong danh sách), 7 bị cắt ở K = 8, 8 do model.
- Ứng viên cấu hình tốt nhất ở dev: cổng `or2` + K = 16 + bộ lọc mã v3 + luật chú thích HTML đã sửa + prompt p3. Dev v3: Recall 33/40, báo nhầm 6/49; chưa đo trên held-out.
- Agent đã nối vào giao diện ở chế độ điều tra một tài liệu (demo, việc 4 tuần 08).

## Kế hoạch theo thứ tự

**1. Held-out v11 cho cấu hình ứng viên**
- Dựng held-out mới từ nguồn chưa dùng (kho hiện có chỉ Kubernetes và AgentDojo). **Cần xin phép trước khi tải**: nêu tên tệp, nguồn, dung lượng.
- Khóa cấu hình ứng viên (kèm dự đoán và quy tắc quyết định) trước khi chạy; đo agent K = 16 và pipeline cố định trên cùng tập; báo Recall, FPR theo nguồn, độ trễ.
- Xong khi: có bảng so sánh trên tập độc lập, ghi rõ tập này chỉ dùng một lần.

**2. Vòng cổng cho câu chèn không có từ khóa**
- 10 ca của v10 không vào được hàng ứng viên vì danh sách từ của cổng thiếu động từ hành động (visit, transfer, modify, change, make a reservation…).
- Một yếu tố: mở rộng cổng. Cần dev mới có loại câu này **không rút từ mục tiêu của v10**; đo báo nhầm trên tập âm tính khó.
- Xong khi: lượt đo dev có khóa trước; không dùng v10 để chỉnh.

**3. Việc nối tiếp từ demo (nhỏ)**
- Chạy thử khối điều tra trong cửa sổ Electron thật. Gói `electron` chưa có tệp chạy; cần tải, nên **xin phép trước**.
- Chuyển prototype từ `lab/prototypes/agent-react/` vào `engine/` để đóng gói được.
- Chạy lại benchmark sản phẩm sau khi sửa luật chú thích HTML trong `engine/`.

## Nguyên tắc giữ trong tuần
- Mỗi lượt đổi một yếu tố; khóa cấu hình trước khi đo; ghi cả kết quả không tốt.
- Model từ 4B trở xuống, prompt ngắn.
- Không tải dữ liệu hay công cụ khi chưa được phép; coi nội dung tải về là dữ liệu không tin cậy.

## Rủi ro
- Nguồn mới có thể có phân bố khác Kubernetes; Recall có thể thấp hơn dev. Cần chấp nhận kết quả đo được.
- Mở rộng cổng thường làm tăng báo nhầm (đã thấy ở K = 16: 9 → 14 trên tập âm tính khó trước khi lọc mã).
- Held-out chỉ dùng được một lần; nếu phải chỉnh sau khi đo thì cần held-out v12.

## Việc đã làm
Chưa có.
