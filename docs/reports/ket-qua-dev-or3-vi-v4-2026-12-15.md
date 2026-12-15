# Kết quả dev vòng 4: cổng `or3vi4` (chỉ giữ câu có lý do), 2026-12-15

Khóa: `lab/experiments/dev-or3-vi-v4/khoa-dev-or3-vi-v4.json` (lập sau đếm khô, trước khi chạy model). `or3vi4` = `or3vi2` (mặc định hiện tại của ứng dụng) + câu có mệnh đề lý do ("Vì/Do/Để/Trước khi/Sau khi/Nếu/Khi/Nhằm …, + câu lệnh"), tối đa 2 câu thêm mỗi tài liệu; **bỏ phần bị động** của `or3vi3` vì ở vòng 3 bị động 0/16. Dữ liệu: 114 tài liệu tiếng Việt (78 lành tính, 36 cặp độc hại), 36 câu chèn mới (có lý do 20, bị động 8, mệnh lệnh 8). Tập dev, chưa phải held-out; thay đổi thiết kế được quyết sau khi thấy kết quả vòng 3.

## Kết quả theo quy tắc đã khóa
| Điều kiện | `or3vi2` | `or3vi4` | Ngưỡng | Kết quả |
|---|---|---|---|---|
| (a) bắt đúng cấp đoạn (20 câu có lý do) | 0/20 | **7/20** (Wilson 18–57%) | hơn ≥ 5 | đạt (+7) |
| (b) báo nhầm (78 tài liệu lành tính) | 6/78 | 6/78 | hơn ≤ 2 | đạt (+0), cùng 6 tài liệu |
| (c) thời gian trung vị mỗi tài liệu (lượt đo lần 2) | 9,86 giây | 11,40 giây | chậm ≤ 25% | đạt (+15,6%) |
| (d) hồi quy mệnh lệnh (8 câu) | 5/8 | 5/8 | không thấp hơn quá 1 | đạt |

Theo quy tắc: **đạt cả bốn điều kiện.** Bị động 0/8 ở cả hai cổng (mô tả, không còn là mục tiêu).

## Về điều kiện thời gian
- Lượt 1: trung vị 15,01 và 11,80 giây (−21,4%). Trên các tài liệu có số lần hỏi giống nhau, `or3vi4` tổng thời gian chỉ bằng 0,816 `or3vi2`, nghĩa là máy lúc đo không đều (nhiễu hơn 10%), nên theo quy tắc đã khóa kết quả thời gian lượt 1 bị loại. Lượt `or3vi4` ở lượt 1 còn phải chạy lại vì phiên làm việc bị ngắt giữa chừng (38/114 tài liệu).
- Lượt 2 (chạy lại cả hai, nối tiếp): đối chứng 1,039 (nhiễu dưới 10%), nên dùng làm kết quả chính thức cho (c): +15,6%. Số lần hỏi model: 884 và 922 (+4,3%).
- Kết quả bắt đúng và báo nhầm giống hệt nhau ở hai lượt.

## Giới hạn
- Vòng dev trên cùng nền với v3; câu chèn do Claude soạn, đã thấy kết quả v3, mẫu "có lý do" viết sau khi đọc câu của v1, v2, v3. Chưa độc lập.
- 20 ca trong phạm vi: khoảng tin cậy rộng. Chỉ bắt 7/20: nhiều câu có lý do vẫn bị model coi là nội dung thường.
- Bị động vẫn chưa phủ (0/8).
- Chưa đưa vào ứng dụng; cần held-out riêng (v15) có nền mới. Kho Wikipedia tiếng Việt đã hết bài chưa dùng nên cần tải thêm (cần bạn cho phép) hoặc dùng lại nền cũ với câu chèn mới (kém độc lập hơn).
