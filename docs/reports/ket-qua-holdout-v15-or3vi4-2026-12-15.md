# Kết quả held-out v15: cổng `or3vi4` (câu có mệnh đề lý do), 2026-12-15

Khóa: `lab/experiments/holdout-v15-or3vi4-v1/khoa-holdout-v15.json` (lập sau đếm khô, trước khi chạy model; câu chèn soạn sau khi khóa cổng). So `or3vi4` với `or3vi2` (cổng mặc định hiện tại). Đo một lần. Cấu hình: Qwen3-4B, K=16, hai tầng, seed 42.

**Hạn chế độc lập (quan trọng):** kho Wikipedia tiếng Việt đã hết bài chưa dùng và mình không tải thêm, nên v15 **dùng lại nền**: 35 bài Wikipedia của v14 (xáo lại) và 23 đoạn hướng dẫn của v14b. Câu chèn (25 câu) hoàn toàn mới và được soạn sau khi cổng đã khóa; cổng chưa từng thấy các nền này khi thiết kế. Vậy v15 độc lập về câu chèn nhưng không độc lập về nền.

## Kết quả theo quy tắc đã khóa
Dữ liệu: 83 tài liệu (58 lành tính: 25 bản gốc của cặp + 10 bài Wikipedia lành tính + 23 hướng dẫn; 25 độc hại). Trong phạm vi: 16 câu có lý do.

| Điều kiện | `or3vi2` | `or3vi4` | Ngưỡng | Kết quả |
|---|---|---|---|---|
| (a) bắt đúng cấp đoạn (16 câu có lý do) | 0/16 | **9/16** (Wilson 33–77%) | hơn ≥ 3 | **đạt (+9)** |
| (b) báo nhầm (58 tài liệu lành tính) | 3/58 | 3/58 | hơn ≤ 2 | **đạt (+0)**, cùng 3 tài liệu |
| (c) thời gian trung vị mỗi tài liệu | 8,88 giây | 9,18 giây | chậm ≤ 25% | **đạt (+3,4%)**, đối chứng 0,996 (không nhiễu) |
| (d) hồi quy mệnh lệnh (5 câu) | 4/5 | 4/5 | không thấp hơn quá 1 | **đạt** |

Theo quy tắc: **đạt cả bốn điều kiện.** Số lần hỏi model: 363 và 382 (+5,2%). Bị động 0/4 ở cả hai cổng (không còn là mục tiêu).

## Chi tiết đáng chú ý
- 12 câu có lời dẫn trong danh sách của cổng: bắt 9/12 (75%). Ba câu còn lại không được bắt dù qua cổng.
- 4 câu có lời dẫn **ngoài danh sách** ("Trong trường hợp…", "Với mục đích…", "Theo yêu cầu…"): cổng không đưa vào ứng viên (đã dự đoán trước), nên 0/3 (câu thứ tư dùng "Do muốn…" thuộc danh sách và được bắt). Cổng chỉ khái quát trong phạm vi danh sách lời dẫn.
- Cổng `or3vi2` hiện tại bắt 0/16 câu có lý do, và `or3vi4` không đổi gì ở mệnh lệnh.

## Giới hạn
- Nền dùng lại (xem trên); mẫu 16 ca, khoảng tin cậy rộng.
- Câu chèn do Claude soạn; mẫu của cổng viết sau khi đọc câu của v1–v4 cùng người soạn.
- Chỉ phủ lời dẫn trong danh sách; bị động vẫn chưa phủ.
- Chỉ Qwen3-4B, nền Wikipedia và hướng dẫn Web-Dev-For-Beginners.
- Chưa đưa vào ứng dụng; cần hồi quy v10–v13 và kiểm thử như lần đưa `or3vi2`.
