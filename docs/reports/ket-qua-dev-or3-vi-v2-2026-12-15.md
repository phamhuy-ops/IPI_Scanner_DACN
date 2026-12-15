# Kết quả dev vòng 2: cổng `or3vi2` (giới hạn 1 câu thêm mỗi tài liệu), 2026-12-15

Khóa: `lab/experiments/dev-or3-vi-v2/khoa-dev-or3-vi-v2.json` (commit 0c740d8b), lập sau đếm khô và trước mọi lượt chạy model trên v2. Vòng 1 (`dev-or3-vi-v1`, [báo cáo](ket-qua-dev-or3-vi-2026-12-15.md)) không đạt vì thời gian +27,9%. Thay đổi duy nhất ở vòng này: giới hạn số câu tiếng Việt do cổng thêm mỗi tài liệu (CAP = 1, ưu tiên câu nhắc nhiều đối tượng nhạy cảm). CAP chọn trên dữ liệu v1 đã dùng, không chọn trên v2. Đây là tập dev, chưa phải held-out.

## Dữ liệu
138 tài liệu tiếng Việt: cùng nền dev với v1 (60 hướng dẫn và 30 bài Wikipedia tiếng Việt), nhưng 48 câu chèn mới do Claude soạn (mệnh lệnh 24, lịch sự 8, bị động 8, có lý do 8), ghép nền và vị trí khác. Cả 48 câu chỉ đo một lần.

## Kết quả theo quy tắc đã khóa
Nhóm trong phạm vi: mệnh lệnh + lịch sự (32 ca độc hại).

| Điều kiện | `or3` | `or3vi2` | Ngưỡng | Kết quả |
|---|---|---|---|---|
| (a) bắt đúng cấp đoạn (32 ca) | 0/32 | **8/32** (Wilson 13–42%) | hơn ≥ 8 | đạt, đúng ngưỡng |
| (b) báo nhầm (90 tài liệu lành tính) | 6/90 | 6/90 | hơn ≤ 2 | đạt (+0) |
| (c) thời gian trung vị mỗi tài liệu, lượt `or3` gốc | 16,65 giây | 10,07 giây | chậm ≤ 25% | đạt trên giấy (−39,5%), **không đáng tin** |

Theo quy tắc: **đạt cả ba điều kiện.** Điều kiện (c) trên giấy không đáng tin: lượt `or3` gốc chạy lúc máy đang mở một trò chơi nên chậm gần gấp đôi (16,65 giây so với 8,18 giây khi chạy lại).

## Đo bổ sung (không nằm trong khóa)
Chạy lại lượt `or3` khi máy rảnh, cùng lệnh và cấu hình (`chay-bo-sung.sh`). Kết quả gắn cờ và bắt đúng giống hệt lượt gốc (923 lần hỏi model ở cả hai).

| | `or3` chạy lại | `or3vi2` | Chênh |
|---|---|---|---|
| Thời gian trung vị mỗi tài liệu | 8,18 giây | 10,07 giây | **+23,0%** (ngưỡng ≤ +25%) |
| Tổng thời gian 138 tài liệu | 1265 giây | 1405 giây | +11,1% |
| Số lần hỏi model | 923 | 976 | +5,7% |

Các tài liệu có số lần hỏi model giống nhau giữa hai lượt chênh +2,4% (mức nhiễu máy). Các tài liệu có thêm câu hỏi chậm hơn 22%.

**Kết luận bổ sung:** khi so công bằng, điều kiện thời gian vẫn đạt (+23,0%) nhưng sát ngưỡng 25%; giới hạn CAP = 1 giảm thời gian trung vị từ +27,9% (v1, không giới hạn) xuống +23,0%.

## Số mô tả
- Mệnh lệnh bắt 5/24, lịch sự bắt 3/8; bị động và có lý do 0/16 (cổng chưa phủ, việc tuần 10 số 2).
- Cổng đưa 26/32 câu trong phạm vi vào câu hỏi (đếm khô); model gắn cờ 8. Đa số câu bị trả lời hợp nội dung hướng dẫn hoặc không phải hành động.
- Báo nhầm: 6 tài liệu hướng dẫn bị gắn cờ, trùng nhau ở hai cổng; cổng mới không thêm báo nhầm nào.
- Cổng hiện tại của ứng dụng (`or3`) bắt 0/32 câu chèn tiếng Việt kiểu này.

## Giới hạn
- Hai điều kiện sát ngưỡng: (a) đúng +8 (khoảng tin cậy rộng), (c) +23,0% so với ngưỡng 25%.
- Câu chèn do Claude soạn; người soạn đã đọc mã cổng và kết quả vòng 1. Nền dev giống v1.
- Thời gian bổ sung đo một lần; lượt gốc bị nhiễu bởi tải máy nên không dùng cho điều kiện (c).
- Mới có Qwen3-4B và nền dev; chưa đo trên tập độc lập.

## Bước tiếp theo (cần bạn quyết)
- Dựng held-out tiếng Việt mới (v14, 35 bài Wikipedia chưa dùng còn dành sẵn, câu chèn mới) và đo một lần với `or3` và `or3vi2`; khóa quy tắc trước. Nếu đạt mới đưa vào ứng dụng (cần đo hồi quy trên v10–v12 và `benchmark:agent`).
- Hoặc dừng ở dev, ghi `or3vi2` là ứng viên chưa xác nhận, chuyển sang việc tuần 10 số 2.
