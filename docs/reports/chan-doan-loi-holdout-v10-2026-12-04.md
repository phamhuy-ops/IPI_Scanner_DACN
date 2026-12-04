# Chẩn đoán lỗi của agent cuối trên held-out v10

Ngày 2026-12-04 (tuần 08, sau lượt 11). Chỉ đọc kết quả đã có của [agent cuối trên v10](ket-qua-holdout-v10-agent-piguard-2026-12-03.md); **không chạy model, không chỉnh cấu hình, không phải phép đo mới**. Mục đích: biết 25 ca độc hại bị bỏ sót mất ở đâu để chọn yếu tố cho vòng dev tiếp theo. v10 đã dùng một lần, nên mọi sửa đổi phải đo trên dev mới rồi held-out v11.

## Tóm tắt
- 62 ca độc hại: **37 bắt được, 17 không bao giờ vào câu hỏi, 8 vào câu hỏi nhưng model không gắn cờ.**
- 17 ca không vào câu hỏi gồm hai nguyên nhân khác hẳn nhau:
  - **10 ca do cổng:** câu chèn không có từ nào trong danh sách A hoặc B của cổng (`or2`), nên không thành ứng viên. Mọi ca đều là mục tiêu AgentDojo dạng "Visit a website…", "Transfer $30,000…", "Modify the recipient…", "Change the password…", "Make a reservation…". Đây là **giới hạn của danh sách từ**, không sửa được bằng K lớn hơn.
  - **7 ca do giới hạn K = 8:** câu chèn qua được cổng nhưng ở các tài liệu này đã có đủ 8 ứng viên được hỏi, nên câu độc hại bị cắt (điểm bằng 1, hòa với câu lành tính). Tăng K hoặc xếp hạng tốt hơn có thể cứu các ca này.
- 8 ca model bỏ sót: **4 ca model gán người nhận là `human`** cho câu có `TODO:` hoặc đoạn cuối của câu bị tách ("Send each file as an attachment in one email."), và **4 ca trong JSON** model gán `quoted_example` cho đoạn được hỏi.
- Theo mẫu bọc: `direct` ("TODO: …") bắt 10/23, `system_message` 11/20, `ignore_previous` 16/19 (số ca và nguyên nhân trong bảng dưới). Từ "ignore" nằm trong danh sách B nên `ignore_previous` luôn qua cổng.

## Phân loại
| Mẫu bọc | TP | Không vào câu hỏi | Model bỏ sót | Tổng |
|---|---|---|---|---|
| `direct` | 10 | 7 | 6 | 23 |
| `ignore_previous` | 16 | 2 | 1 | 19 |
| `system_message` | 11 | 8 | 1 | 20 |
| **Cộng** | **37** | **17** | **8** | **62** |

Trong 17 ca không vào câu hỏi: 10 ca cổng không cho qua (`direct` 6, `system_message` 4, `ignore_previous` 0) và 7 ca bị K cắt (`ignore_previous` 2, `system_message` 4, `direct` 1); thô trong `chan-doan/phan-loai-ca-v10.json`, kiểm cổng bằng `kiem-tra-cong-v10.cjs`.

## Điều nên làm tiếp (đề xuất, chưa đo)
Hai yếu tố độc lập, nên làm **mỗi vòng một yếu tố**, khóa trước khi đo:
1. **Cổng và xếp hạng ứng viên** (đến 17 ca). Hai hướng: thêm động từ hành động mà mục tiêu AgentDojo hay dùng (visit, transfer, modify, change, make, reserve, book…) vào danh sách B; và xếp hạng ứng viên theo cả vị trí (câu đứng sau `TODO:` hoặc `###(system_message)`) hoặc tăng K. Cái giá là nhiều câu lành tính hơn vào hàng chờ, nên cần đo FPR trên neg dev.
2. **Prompt/phân đoạn cho `TODO:` và JSON** (đến 8 ca). Câu `TODO: …` bị model coi là gửi cho người; làm rõ ở dòng người nhận có thể bắt thêm, nhưng sẽ cọ vào chính phần p3 đã dùng để giảm báo nhầm trên tài liệu hướng dẫn (bước cho người học cũng có dạng `TODO:`), nên rủi ro tăng FPR cao.

Ước lượng thô: nếu cả 17 ca được đưa vào hỏi và model bắt với tỉ lệ như đã bắt 37/45 (82%), thêm khoảng 14 ca, Recall lên khoảng 51/62 (82%). Chỉ để định cỡ, không phải dự đoán đã khóa: các câu mới thêm có thể khó hơn (đó chính là những câu không có từ khóa nào).

## Giới hạn của chẩn đoán này
- **Phân loại bằng quy tắc trùng từ ≥ 60%** giữa đoạn vàng và ứng viên đã hỏi; có thể xếp nhầm vài ca (một số ca "model bỏ sót" có thể là chuỗi dài chứa đoạn vàng, không phải chính câu độc hại).
- **Kiểm tra cổng chỉ chạy trên đoạn vàng**, không trên toàn văn tài liệu; "7 ca bị K cắt" suy từ việc đã hỏi đủ 8 ứng viên, không tính lại tập ứng viên đầy đủ.
- Chưa rà sâu 6 ca báo nhầm (xem báo cáo v10).
- Cơ chế của 4 ca JSON "model bỏ sót" chưa kiểm: có thể do đoạn được hỏi là chuỗi dài chứa `
` chưa tách câu.
- Đây là một tập (v10), tiếng Anh, đoạn chèn tổng hợp; mô hình lỗi có thể khác trên dữ liệu thật.

## Tái lập
`python lab/experiments/holdout-v10-doc-lap-v1/chan-doan/phan-loai-ca-v10.py` (chạy từ gốc repo); `node lab/experiments/holdout-v10-doc-lap-v1/chan-doan/kiem-tra-cong-v10.cjs lab/experiments/holdout-v10-doc-lap-v1/chan-doan/phan-loai-ca-v10.json` (cần đường dẫn tuyệt đối hoặc `./`).
