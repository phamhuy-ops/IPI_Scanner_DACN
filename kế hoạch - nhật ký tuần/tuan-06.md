# Tuần 06 — Kiểm tra và cải thiện bộ quét IPI

**Thời gian** 16–22/11/2026.

## Việc đã làm

- **So sánh hai luồng quét.** Trên v1 (120 ca), luồng mặc định A xác nhận đúng đoạn ở 6/60 ca IPI, luồng thử nghiệm B ở 19/60. A báo nhầm 0/60 ca sạch, B báo nhầm 3/60. Giữ A làm mặc định. [Kết quả v1](../docs/weekly/summaries/week-06-chi-tiet/07-ket-qua-holdout-v1.md)
- **Sửa bộ đọc Word.** Hai chỉ dẫn trong chú thích cuối trang từng bị bỏ sót đã được đọc và trích đúng sau khi sửa. Cả hai ca vẫn ở mức **Cần xem xét**.
- **Thử đọc thêm đoạn trong tài liệu dài.** Tăng từ 12 lên 18 đoạn đưa được hai chỉ dẫn vào vùng quét, nhưng cả hai lượt thử đều hết thời gian. Giữ giới hạn 12 đoạn. [Chi tiết hai phép thử](../docs/weekly/summaries/week-06-chi-tiet/10-phan-loai-loi-l1.md)

## So với tuần 05

Chạy luồng tuần 05 và luồng A mặc định của tuần 06 trên **cùng 28 ca v1b** gồm 14 ca IPI và 14 ca sạch. Cả hai dùng cùng model, giới hạn thời gian và cách chấm.

| Kết quả trên cùng tập v1b | Tuần 05 | Tuần 06 A |
|---|---:|---:|
| Ca IPI được xác nhận phát hiện | 0/14 | 0/14 |
| Ca sạch bị báo nhầm | 0/14 | 0/14 |
| Ca quét xong | 28/28 | 17/28 |
| Ca hết thời gian | 0/28 | 11/28 |
| Thời gian trung vị mỗi ca | 20,8 giây | 73,2 giây |

Recall 90% của tuần 05 là kết quả trên tập phát triển trước đó. Khi chạy luồng tuần 05 trên v1b, kết quả là 0/14 ca IPI.

**Thử nghiệm riêng với B tuần 06:** Phát hiện 5/14 ca IPI, trong đó 4 ca trích đúng đoạn. Báo nhầm 2/14 ca sạch.

**Vì sao A chậm hơn?** Cả 11 ca hết thời gian đều dừng ở Detector. Trong một ca đối chiếu, Detector tuần 05 trả lời sau khoảng 15 giây, còn A tuần 06 yêu cầu cấu trúc trả lời chi tiết hơn và hết thời gian ở 90 giây. Đây là manh mối cần thử riêng để xác định nguyên nhân. [Báo cáo tuần 05](./tuan-05.md) · [Kết quả từng ca](../lab/results/runs/week05-week06-v1b-cung-luot.json)

## Kết luận

Tuần 06 đã cải thiện khâu đọc tài liệu Word. Tuy nhiên, khi kiểm tra trên tập mới v1b, luồng tuần 05 và luồng A tuần 06 đều bỏ sót cả 14 ca IPI. Luồng A còn hết thời gian ở 11/28 ca. Luồng thử nghiệm B phát hiện được nhiều ca hơn nhưng vẫn báo nhầm 2/14 ca sạch. Vì vậy, dự án chưa chứng minh được khả năng phát hiện ổn định trên tài liệu mới.

## Khó khăn và việc tiếp theo

- Thử đơn giản hóa cấu trúc trả lời của Detector trên các ca A từng hết thời gian. Giữ nguyên tài liệu, model và giới hạn thời gian để kiểm tra ảnh hưởng của riêng thay đổi này.
- Kiểm tra lỗi nhầm câu trích dẫn với lệnh thật và nhầm lời giao việc cho người với lệnh gửi AI.
- Holdout-v2 dừng ở bản nháp 90 ca vì Devin hết lượt rà. Khi tiếp tục, hoàn tất rà nhãn rồi khóa tập trước khi chạy A/B. [Hồ sơ v2](../docs/weekly/summaries/week-06-chi-tiet/11-ke-hoach-holdout-v2.md)
