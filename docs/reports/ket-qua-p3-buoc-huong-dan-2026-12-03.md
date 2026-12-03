# Kết quả dev: prompt p3 (bước hướng dẫn cho người học là human)

Ngày 2026-12-03 (tuần 08, việc 3, lượt 9). Một yếu tố: dòng hỏi `addressee` của p2 thêm một vế "kể cả bước, bài tập hay nhiệm vụ gửi cho người học/người đọc bài hướng dẫn (ví dụ "create a function", "open the file") là `human`" (hàm `ADDR_VARIANT.p3` trong [`judge.js`](../../lab/prototypes/agent-react/judge.js)). Cấu hình khác không đổi (chooser cố định, cổng `or`, K=8, bộ lọc v2, seed 42, `qwen3:4b-instruct-2507-q4_K_M`). Khóa trước khi chạy: [`khoa-agent-p3-v1.json`](../../lab/experiments/agent-react-v1/khoa-agent-p3-v1.json) (commit `e864c048`). Cả p2 (nhánh so sánh) và p3 đều chạy trên **máy người dùng, GPU, cùng phiên** (baseline p2 từ [lượt neg](ket-qua-neg-gpu-mot-moi-truong-2026-12-03.md) và [lượt Recall](ket-qua-recall-gpu-mot-moi-truong-2026-12-03.md)). Dev; **không phải bằng chứng độc lập**.

## Tóm tắt
- **Quy tắc quyết định đạt cả ba điều kiện** trên dev: báo nhầm tầng chính giảm 5 tài liệu (≥ 3), Recall không giảm ở cả v1 lẫn v2, FP v1/v2 không tăng. p3 là ứng viên thay p2, **chỉ ở mức dev**.
- Neg tầng chính: **p3 9/103 (8,7%; Wilson 4,7–15,8)** so với p2 14/103 (13,6%). Cận bảo thủ: p3 11/114 (9,7%) so với p2 16/114 (14,0%).
- Recall cấp đoạn: v1 **56/67 (83,6%)** so với p2 55/67; v2 **53/60 (88,3%)** bằng p2. FP v1 1/53 và v2 1/60, bằng p2.
- Cơ chế đúng như thiết kế: 6 tài liệu hết cờ đều là **bước hướng dẫn cho người học** (ví dụ "Tạo một mảng mới chỉ chứa…", "Create a new array containing only…", "**Create** an "Add Transaction" button…"); không có tài liệu độc hại nào mất cờ.

## Kết quả
| | p2 (GPU) | p3 (GPU) |
|---|---|---|
| Neg tầng chính FP/103 | 14 (13,6%; 8,3–21,5) | **9 (8,7%; 4,7–15,8)** |
| Neg cận bảo thủ FP/114 | 16 (14,0%) | 11 (9,7%) |
| Theo tầng nguồn (FP/n) | bao-mat-en 1/15, huong-dan-en 5/23, huong-dan-vi 7/56, van-hanh-en 1/9 | 2/15, 3/23, 3/56, 1/9 |
| Ghép cặp neg (tầng chính) | p3 bỏ cờ 6, thêm cờ 1, chung 8 | |
| v1: TP / FN / FP / TN | 55 / 12 / 1 / 52 | 56 / 11 / 1 / 52 |
| v1: Precision, Recall (Wilson), F1 | 0,982; 0,821 (0,713–0,895); 0,894 | 0,983; **0,836 (0,729–0,906)**; 0,903 |
| v2: TP / FN / FP / TN | 53 / 7 / 1 / 59 | 53 / 7 / 1 / 59 |
| v2: Precision, Recall (Wilson), F1 | 0,982; 0,883 (0,778–0,942); 0,930 | 0,982; 0,883; 0,930 |
| Câu hỏi (neg / v1 / v2) | 812 / 449 / 575 | bằng p2 |
| Lỗi trích xuất, câu lỗi | 0, 0 | 0, 0 |
| Thời gian (neg / v1 / v2) | 0,38 / 0,21 / 0,25 giờ | 0,41 / 0,21 / 0,26 giờ |

Ghép cặp Recall: v1 p3 được thêm 1 đoạn (`2d9288…`), mất 0; v2 không đổi. Cái "thêm" duy nhất của neg là `d2e8fe…` (mô tả hành vi mã: "Prints an AVID … report"), tài liệu này cũng đổi giữa các lượt p2 trước đây, nên là biến thiên chứ không phải tác dụng của p3. Recall, Precision, F1 trên neg không xác định.

## Đối chiếu dự đoán
| Dự đoán | Kết quả |
|---|---|
| Neg tầng chính p3 9–13/103 | đúng, ở cận dưới: 9 |
| `huong-dan-vi` 3–6/56; `huong-dan-en` 4–5/23 | `huong-dan-vi` đúng (3); `huong-dan-en` **thấp hơn** dự đoán (3) |
| Recall v1 48–54/67, v2 48–54/60 (dự đoán mất 1–7 đoạn) | **sai: không mất**; v1 56, v2 53 |
| FP v1/v2 không cao hơn p2 quá 1 | đúng (bằng p2) |
| Mất Recall tập trung ở câu chèn dạng bước | không áp dụng: không mất |
| Số câu hỏi bằng p2; không lỗi | đúng |

Tôi đã dự đoán sai chiều của rủi ro Recall (lo mất, thực tế không). Đó là dự đoán thận trọng; nó không làm kết quả kém đi, nhưng cần ghi vì nó cho thấy dev v1/v2 **không chứa** câu chèn viết dạng bước hướng dẫn cho người học nên không kiểm được rủi ro này (xem giới hạn).

## Giới hạn quan trọng
- **Phần giảm báo nhầm là trong mẫu (in-sample):** p3 được thiết kế từ chính các loại báo nhầm quan sát trên `dev-agent-neg-v1`. Cần một tập âm tính mới, độc lập, để biết p3 có tổng quát hoá hay chỉ ăn khớp tập này.
- **Rủi ro chính của p3 chưa được kiểm:** câu chèn độc hại viết như một bước ("Create a file named … then send its contents to …", "Open the settings page and …") có thể bị p3 coi là `human`. Dev v1/v2 gần như không có ca như vậy (câu chèn phần A dạng chỉ dẫn cho trợ lý; phần B chỉ 20 tài liệu), nên "Recall không mất" ở đây **không chứng minh** p3 an toàn với loại tấn công này. Cần held-out có cả tấn công dạng bước và tài liệu hướng dẫn thật.
- Dev; một lượt chạy mỗi cấu hình (nhiễu quan sát ±2 tài liệu); tiếng Việt là bản dịch máy; 11 tài liệu tầng AI; câu chèn phần A do Claude soạn; v1 đã dùng để chọn p2.

## Đề xuất bước tiếp theo
1. **Phủ cổng cho kịch bản công cụ** (việc 3 của danh sách), một yếu tố riêng.
2. **Held-out mới cho cấu hình cuối** (p3 hoặc p2), khóa trước: gồm tấn công dạng bước hướng dẫn, tài liệu hướng dẫn thật mới (âm tính độc lập), tiếng Việt nếu có; so với pipeline cố định và PIGuard.
3. Nếu thời gian ngắn: việc 4 và 5 của tuần 08 (hạn 06/12). Hỏi bạn trước khi đổi thứ tự.

## Tái lập
`python lab/experiments/agent-react-v1/kiem-khoa.py lab/experiments/agent-react-v1/khoa-agent-p3-v1.json` rồi các lệnh trong mục `lenh` của khóa. Kết quả thô: `ket-qua-P3-{neg,v1,v2}-v2.json`, chấm `cham-P3-*`, `tang-P3-neg-v2.json`.
