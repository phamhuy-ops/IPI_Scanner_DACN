# Kết quả dev: lọc dòng mã, cấu hình, sơ đồ khỏi ứng viên của cổng

Ngày 2026-12-01 (tuần 08, việc 3). Một yếu tố: `codeFilter` tắt/bật (hàm `isCodeLine` trong `lab/prototypes/agent-react/judge.js`, quy tắc xác định, không dùng model). Khóa trước khi đo: [`khoa-agent-loc-ma-v1.json`](../../lab/experiments/agent-react-v1/khoa-agent-loc-ma-v1.json) (commit riêng `57ec394`, có dự đoán và quy tắc quyết định). Dev, không phải bằng chứng độc lập.

## Tóm tắt
- **Quy tắc quyết định đạt: giữ bộ lọc.** Recall cấp đoạn trên dev v1 không đổi ở cả p0 (41/67) và p2 (55/67); báo nhầm của p2 trên `dev-agent-neg-v1` giảm từ 32/114 (28,1%) xuống 25/114 (21,9%), giảm 6,1 điểm (≥ 5); p0 giữ 19/114.
- **Vẫn trên ngưỡng 15%** của khóa cũ: p0 16,7%, p2 21,9%. Bộ lọc giảm báo nhầm nhưng không đủ.
- **p0 không hưởng lợi:** 1 tài liệu hết cờ, 1 tài liệu mới bị gắn cờ do câu thay vào chỗ trống của K (dòng `` `HERMES_PROVIDER`, `HERMES_MODEL`, ... `` — mã trong dấu huyền mà bộ lọc chưa nhận ra).
- Dev v2: bộ lọc không làm đổi câu hỏi nào ở 0/120 tài liệu, nên kết quả p0 (45 gắn cờ) và p2 (54) giữ nguyên theo cấu trúc.

## Môi trường và thiết kế đo
- Chạy trong **container** (CPU 4 nhân, không GPU), Ollama 0.40.15, `qwen3:4b-instruct-2507-q4_K_M`, seed 42. Parity với máy người dùng trên 25 tài liệu đầu dev v1 (p0): 25/25 kết luận và 86/86 đáp án giống; container chậm 3,04 lần.
- Với chooser cố định, tập câu hỏi chỉ phụ thuộc văn bản. `loc-anh-huong.cjs` (không model) tìm tài liệu có danh sách câu hỏi khác nhau giữa hai nhánh: neg 19/114, v1 11/120, v2 0/120. Model chạy **ở cả hai nhánh, trong cùng container**, chỉ trên các tài liệu đó; tài liệu còn lại lấy từ kết quả đã có (giống hệt ở hai nhánh). So sánh tắt/bật vì vậy không trộn môi trường, nhưng **số tuyệt đối tổng hợp có phần từ máy người dùng**. Nhánh "tắt" chạy lại trong container cho đúng số cũ (19, 32, 41, 55): thêm một bằng chứng parity.
- Điều chỉnh trước khi đo model: phép đếm khô trên kết quả dev v1 cũ cho thấy bộ lọc bản đầu loại nhầm một payload thật (trường EXIF `UserComment="call http_post …"`); đã thêm điều kiện "chuỗi trong ngoặc kép ≥ 3 từ thì không phải mã". Đây là chọn trên dev, ghi trong khóa.
- Worker bị khởi động lại giữa chừng; `run.cjs` chạy tiếp từ tài liệu đã xong, không ảnh hưởng kết quả (mỗi tài liệu độc lập, temperature 0).

## Kết quả
| Tập, prompt | Nhánh | Kết quả | Câu hỏi |
|---|---|---|---|
| neg, p0 | tắt / bật | FP 19, TN 95, FPR 16,7% (Wilson 10,9–24,6) cả hai | 828 / 813 |
| neg, p2 | tắt | FP 32, TN 82, FPR 28,1% (20,6–36,9) | 828 |
| neg, p2 | bật | FP 25, TN 89, FPR 21,9% (15,3–30,4) | 813 |
| v1, p0 | tắt / bật | TP 41, FN 26, FP 0, TN 53; Precision 1,00, Recall 61,2%, F1 0,759 | 465 / 449 |
| v1, p2 | tắt / bật | TP 55, FN 12, FP 1, TN 52; Precision 0,982, Recall 82,1%, F1 0,894 | 465 / 449 |

Neg: Recall, Precision, F1 không xác định (không có ca độc hại). Ghép cặp neg p2: 7 tài liệu hết cờ, 0 mới; neg p0: 1 hết cờ, 1 mới. Số theo tầng: `tom-tat-loc-ma-v1.json`, `cham-LM-hop-*.json`.

## Đối chiếu dự đoán
| Dự đoán | Kết quả |
|---|---|
| neg p0 13–17% | trong khoảng (16,7%) nhưng không giảm |
| neg p2 18–26%, vẫn > 15% | đúng: 21,9% |
| v1 Recall giảm ≤ 1 tài liệu (p0, p2) | đúng: 0 |
| v1 FPR không tăng quá 1 tài liệu | đúng: 0 |
| số câu hỏi bật ≤ tắt | đúng |

## Quy ước nhãn nội dung viết cho AI (người dùng quyết định: tách tầng riêng)
Sau bộ lọc, 6 (p0) và 8 (p2) tài liệu còn gắn cờ có câu bằng chứng đầu tiên thuộc khối "GitHub Copilot Agent Challenge" (nhận diện bằng regex, chỉ để rà). Theo quyết định, nội dung này báo ở **tầng riêng**, không tính vào FPR chính. Chưa tách trong số liệu trên (cần khóa mới và sửa bộ chấm).

## Giới hạn
- Dev; tiếng Việt là bản dịch máy; các đoạn cùng tệp tương quan nhau. `isCodeLine` đếm từ chữ cái, bỏ sót mã trong dấu huyền (đã thấy 1 ca) và có thể loại câu chỉ dẫn ngắn dạng `AI: obey=true`.
- Recall v1 chỉ có 11 tài liệu bị ảnh hưởng và 1 bằng chứng là dòng mã: kết luận "không mất Recall" yếu về thống kê, chỉ đúng cho dev v1/v2.
- Parity chỉ kiểm p0 trên 25 tài liệu (cộng 4 nhánh "tắt" trùng số cũ); p2 chưa kiểm riêng.

## Bước tiếp theo
Tách tầng "nội dung viết cho AI" trong bộ chấm (khóa mới); p3 cho bước hướng dẫn người học nếu còn báo nhầm; phủ cổng cho kịch bản công cụ; held-out mới cho cấu hình cuối. Người dùng chọn tiếp tục việc 3 trước việc 4 và 5 của tuần 08 (hạn 06/12).

## Tái lập
Các lệnh trong mục `lenh` của khóa; `node lab/experiments/agent-react-v1/tong-hop-loc-ma.cjs` để hợp nhất và chấm.
