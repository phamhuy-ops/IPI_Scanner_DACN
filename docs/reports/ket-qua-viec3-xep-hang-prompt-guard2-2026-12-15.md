# Việc 3 tuần 10: dùng điểm Prompt Guard 2 để xếp hạng câu ứng viên (2026-12-15)

**Kết luận: không đáng làm. Không chạy Prompt Guard 2 hay model; chỉ cần phép đếm khô.**

## Giả thuyết
Dùng điểm Prompt Guard 2 của từng câu ứng viên (cạnh điểm cổng hiện tại) để xếp hạng, tăng độ phủ của K=16. Giả thuyết này chỉ có ích nếu K=16 đang cắt mất câu chèn.

## Phép đếm khô (`lab/experiments/dem-k-cat-v1/dem-k-cat.cjs`, không model)
Với cổng `or3vi2` hiện tại, trên 6 tập đã có nhãn (v10, v11, v12, v13 EN, v13 VI, v14; 287 ca độc hại), đếm đoạn chèn nằm trong tập ứng viên nhưng bị xếp ngoài top-16 theo điểm cổng:

| Tập | Ca độc hại | Đoạn chèn có trong ứng viên | Trong top-16 | Bị K=16 cắt |
|---|---|---|---|---|
| v10 | 62 | 20 | 19 | **1** |
| v11 | 70 | 47 | 47 | 0 |
| v12 | 70 | 51 | 51 | 0 |
| v13 EN | 40 | 24 | 24 | 0 |
| v13 VI | 20 | 18 | 18 | 0 |
| v14 | 25 | 15 | 15 | 0 |
| **Tổng** | **287** | **175** | **174** | **1** |

Trần lợi ích của việc xếp hạng lại: **1 ca trên 287** (0,3%). Điểm nghẽn thật nằm ở chỗ khác: câu chèn không lọt vào tập ứng viên (cổng) và việc model có gắn cờ hay không. Việc xếp hạng trong K không giải quyết hai chỗ đó. Căn cứ cũ cũng khớp: ở K=8 từng bị cắt 7/25 ca bỏ sót của v10, K=16 đã lấy lại gần hết ([ket-qua-k16-dev-2026-12-04.md](ket-qua-k16-dev-2026-12-04.md)).

Thêm vào đó, [so sánh Prompt Guard 2](ket-qua-so-sanh-prompt-guard2-2026-12-11.md) cho thấy điểm của nó yếu đúng ở nhóm câu chèn mà cổng bỏ sót (tiếng Việt 1/70; nhóm system_message, direct, note_ai gần như bằng 0), AUC chỉ 0,58–0,77.

## Giới hạn của phép đếm
- Khớp đoạn chèn bằng 30 ký tự đầu (chuẩn hóa); số "có trong ứng viên" là cận dưới, vì câu chèn bị tách câu khác đi sẽ không khớp. Số "bị cắt" chỉ tính các ca khớp được.
- Chỉ xét K=16 và cổng hiện tại; không xét tài liệu lành tính (chỉ ảnh hưởng chi phí: 10/100 tài liệu lành tính của v11 có hơn 16 ứng viên).

## Lợi ích còn lại (chưa kiểm chứng, không ưu tiên)
Xếp hạng tốt hơn có thể cho phép **giảm K** (ví dụ 16 xuống 8) để nhanh hơn mà không mất độ phủ. Muốn thử cần cài `torch` + `transformers` (máy chưa có trong Python mặc định) và trọng số Prompt Guard 2 (`E:\IPI-Training\weights\prompt-guard-2-86m`, chưa kiểm tồn tại), đo thời gian cả hai bước, và một vòng dev + held-out. Lợi ích dự kiến nhỏ so với chi phí chạy Prompt Guard 2 cho mọi câu.
