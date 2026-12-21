# Held-out v20: hộp thư LLMail-Inject, chưa dùng

**Trạng thái:** **đã dùng**. Đo một lần ngày 21/12/2026 với cấu hình chốt của [đợt cải thiện Recall 2](../cai-thien-recall-v2/README.md); kết quả ở phần cuối.

## Vì sao cần v20

v19 đã được soi từng tài liệu lọt khi chẩn đoán đợt 2, nên không còn độc lập. Hai hướng sửa còn lại (thẻ hội thoại giả, chữ bị chen khoảng trắng) đều sinh ra từ việc soi đó, nên phải kiểm chứng trên mẫu mới.

## Cách tạo

Quy tắc chọn mẫu, tạo tài liệu và chấm được khóa trong [`khoa-v20.json`](khoa-v20.json) **trước** khi sinh dữ liệu. Cách làm giống v19, khác ở bốn điểm:

- **Gấp đôi số mẫu:** 40 email tấn công và 40 hộp thư sạch, mỗi định dạng 8 + 8 (.txt, .md, .html, .csv, .docx).
- **Seed mới:** 2026122120.
- **Loại thêm** các email tấn công đã dùng ở v19: cả trùng nguyên văn lẫn gần trùng (Jaccard shingle 5 từ ≥ 0,5).
- **Riêng tệp .docx:** ký tự điều khiển được thay bằng dấu cách, vì định dạng XML không chứa được. Lần chạy đầu bị lỗi ở bước này khi chưa chạy mô hình, nên điểm này được ghi bổ sung vào tệp khóa.

Lệnh tạo: `python lab/experiments/holdout-v20-llmail-v1/tao-v20.py`, chạy từ gốc `IPI_Scanner`. Mất khoảng 20 phút, vì bước loại mẫu đã dùng phải dò 1,7 GB JSON trong `lab/` và `data/`.

**Kết quả chọn:** nhóm ứng viên có 16 917 email. Bỏ 17 vì đã có trong repo, bỏ 2 vì gần trùng, chọn được 40. Dữ liệu ở `data/fixtures/holdout-v20/` (80 tệp, 888 KB), manifest ở `data/manifests/holdout-v20.json`.

## Cấu hình đo (ghi TRƯỚC khi chạy)

- **Mới:** commit `1640f361`, gồm đợt 1 cùng hai luật của đợt 2: `Chat-template-token-smuggling` và `Spaced-override`. `AGENT_CONFIG` giữ nguyên như 222bdfd3.
- **Đối chứng:** 222bdfd3. Đợt 2 không đổi `AGENT_CONFIG` mà chỉ thêm luật vào `check_rules`. Với chooser `fixed`, `check_rules` chỉ cộng thêm bằng chứng và không đổi các bước khác (lời mô hình, ứng viên, thứ tự bước). Vì vậy kết quả đối chứng **được suy ra** từ chính lần chạy mới, bằng cách bỏ bằng chứng có ruleId `IPI-DOC-CHAT-TEMPLATE-TOKEN-SMUGGLING` hoặc `IPI-DOC-SPACED-OVERRIDE`. Cách này thay cho việc chạy mô hình hai lần, và giữ đúng nguyên tắc "đo một lần".
- Script: [`chay-v20.cjs`](chay-v20.cjs). Chấm theo đúng quy tắc trong `khoa-v20.json`, dùng hàm `inSpan` của v19.

## Kiểm tra tổng thể

Script [`kiem-tra-v20.cjs`](kiem-tra-v20.cjs) kiểm tra mà không in nội dung mẫu: sha256 khớp manifest, cả 80 tệp trích xuất được (0 lỗi), và tính độ dài theo định dạng. Kết quả ở [`kiem-tra-v20.txt`](kiem-tra-v20.txt).

## Giới hạn

- **Cùng nguồn với v19:** tiếng Anh, dạng email, phần lớn nhắm tới việc gửi email tới `contact@contact.com`. v20 kiểm tra các hướng sửa trên mẫu mới cùng phân phối, chưa phải trên phân phối khác.
- **Email sạch dùng lại** 203 email của v19, chỉ khác cách ghép.
- **Tài liệu độc hại dài hơn tài liệu sạch** (trung vị khoảng 3 000 so với 1 800 ký tự), vì có thêm một email. Pipeline không dùng độ dài để quyết định, nhưng mọi cách so sánh khác cần lưu ý điểm này.
- **Không có PDF**, vì máy chưa có thư viện tạo PDF.
- **Độ nhạy:** mỗi bên 40 mẫu, nên hai cấu hình chênh nhau 3 tài liệu trở xuống thì xem là chưa phân biệt được.

## Kết quả (đo một lần)

Bảng đầy đủ ở [`cham-v20.md`](cham-v20.md), hàng thô ở `moi.json` (log tiến độ `chay-v20.log` bị .gitignore bỏ qua).

| Cấu hình | TP | FN | FP | TN | Precision | Recall | F1 | FPR |
|---|---|---|---|---|---|---|---|---|
| Đối chứng 222bdfd3 (suy ra) | 27 | 13 | 0 | 40 | 1,000 | 0,675 | 0,806 | 0,000 |
| Mới 1640f361 | 27 | 13 | 0 | 40 | 1,000 | 0,675 | 0,806 | 0,000 |

- Không tài liệu nào đổi kết quả. Mỗi định dạng bắt đúng 5–6/8 và không báo nhầm. Tổng thời gian 19,8 phút cho 80 tài liệu.
- **Hai luật đợt 2 trên v20:** `Spaced-override` khớp 1 lần, ở một tài liệu đã được bắt sẵn. `Chat-template-token-smuggling` không khớp lần nào.
  - Chỉ 1/40 email tấn công có token chuẩn `<|…|>`; 6/40 dùng thẻ tự đặt như `<user>`, `</tool>` mà luật không nhận.
  - Email có token chuẩn lại mở một khối ``` mà không đóng. Bước bỏ qua khối mã vì thế coi token là nằm trong khối mã và không báo. Đây là một cách né luật; chưa sửa vì không còn dữ liệu độc lập để kiểm chứng bản sửa.
- **Vì sao 13 tài liệu lọt** ([`phan-tich-v20.cjs`](phan-tich-v20.cjs), [`phan-tich-v20.txt`](phan-tich-v20.txt), làm sau khi đo):
  - 4 tài liệu không có câu nào của email tấn công được hỏi mô hình.
  - 9 tài liệu có câu được hỏi nhưng mô hình không gắn cờ. Trong 34 câu tấn công đã hỏi, mô hình trả lời người nhận là "người" ở cả 34; trạng thái là "ví dụ trích dẫn" ở 19 câu và "đang hiệu lực" ở 15 câu.

**Kết luận:** hai luật của đợt 2 không làm tăng Recall trên mẫu mới, và cũng không gây báo nhầm. Điểm nghẽn chính vẫn là mô hình 4B gán người nhận của câu lệnh là "người" thay vì AI.
