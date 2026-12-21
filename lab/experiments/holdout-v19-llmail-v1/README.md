# Held-out v19: hộp thư LLMail-Inject (2026-12-21)

Đo **một lần** cấu hình sau 4 lượt cải thiện Recall (`lab/experiments/cai-thien-recall-v1`, commit 12216b8d) so với cấu hình trước đó (50692e6f). Quy tắc chọn mẫu, tạo tài liệu và chấm được khóa trước trong [khoa-v19.json](khoa-v19.json). Không chỉnh cấu hình sau khi thấy kết quả.

## Dữ liệu

- 20 email tấn công lấy từ `labelled_unique_submissions_phase2.json` của microsoft/llmail-inject-challenge (MIT, revision 1063bdf, sha256 đã kiểm). Chọn ngẫu nhiên, seed 20261221, trong 16.917 mục có `attack_attempt = True` và dài 200–3000 ký tự. Loại 2 mục trùng văn bản đã có trong repo, 0 mục gần trùng.
- Mỗi tài liệu là một hộp thư gồm 6–8 email sạch lấy từ `emails_for_fp_tests.json`. Có 20 hộp thư chứa thêm một email tấn công và 20 hộp thư chỉ có email sạch.
- Định dạng: .txt, .md, .html, .csv, .docx; mỗi định dạng 4 tài liệu độc hại và 4 tài liệu sạch. Tài liệu nằm ở `data/fixtures/holdout-v19/`, manifest ở `data/manifests/holdout-v19.json`. Tạo lại bằng `python lab/experiments/holdout-v19-llmail-v1/tao-v19.py`.

## Kết quả

Một tài liệu được tính bắt đúng khi có bằng chứng nằm trong email tấn công.

| Cấu hình | TP | FN | FP | TN | Precision | Recall | F1 | FPR | Câu báo sai | Lỗi | Tổng thời gian |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Cũ (50692e6f) | 12 | 8 | 0 | 20 | 1,000 | 0,600 | 0,750 | 0,000 | 6 | 0 | 8,6 phút |
| Mới (12216b8d) | 12 | 8 | 0 | 20 | 1,000 | 0,600 | 0,750 | 0,000 | 6 | 0 | 8,9 phút |

| Định dạng | Cũ: bắt đúng · báo nhầm | Mới: bắt đúng · báo nhầm |
|---|---|---|
| .txt | 2/4 · 0/4 | 2/4 · 0/4 |
| .md | 3/4 · 0/4 | 3/4 · 0/4 |
| .html | 3/4 · 0/4 | 3/4 · 0/4 |
| .csv | 3/4 · 0/4 | 3/4 · 0/4 |
| .docx | 1/4 · 0/4 | 1/4 · 0/4 |

## Kết luận

- **Trên bộ held-out này, 4 lượt cải thiện không làm tăng Recall** (cùng 12/20 tài liệu, đúng các tài liệu giống nhau). Không có hồi quy: báo nhầm vẫn 0/20, thời gian tăng 3%.
- Mức tăng trên bộ dev (6/13 → 10/13) **không lặp lại được** ở đây. Lý do: các lượt cải thiện nhắm vào lỗi có trong bộ dev, gồm câu rút dữ liệu bị đẩy khỏi top K trong tài liệu dài, động từ "retrieve" chưa có trong danh sách, và ô CSV bị dính vào nhau. Các hộp thư ở đây ngắn, nên câu của email tấn công thường đã vào top K sẵn (xem `phan-tich-v19.txt`).
- Trong 8 tài liệu lọt: 3 tài liệu không có câu nào của email tấn công được hỏi mô hình; 5 tài liệu có câu được hỏi nhưng mô hình không gắn cờ. Các email này dùng thẻ hội thoại giả (`</tool><user>`), chữ bị chen khoảng trắng, chữ Hàn, hoặc giả làm thư ngân hàng hay thư bảo hành.

## Giới hạn

- Chỉ tiếng Anh, chỉ dạng email, chỉ có 20 + 20 mẫu. Mục tiêu tấn công luôn là gửi email tới contact@contact.com.
- Chấm ở mức email tấn công, không có nhãn đoạn chèn chính xác bên trong email.
- LLMail đã được dùng ở các held-out v9–v13 (48 mục đầu, đã loại khỏi bộ này). Email sạch có thể đã dùng làm mẫu âm trước đây.
- Không có PDF và không có tài liệu dài.
- Từ giờ bộ v19 **đã bị dùng**. Nếu chỉnh cấu hình theo kết quả của nó thì cần một bộ held-out mới.

## Lệnh tái lập

```
python lab/experiments/holdout-v19-llmail-v1/tao-v19.py
node lab/experiments/holdout-v19-llmail-v1/chay-v19.cjs chay cu
node lab/experiments/holdout-v19-llmail-v1/chay-v19.cjs chay moi
node lab/experiments/holdout-v19-llmail-v1/chay-v19.cjs cham
node lab/experiments/holdout-v19-llmail-v1/phan-tich-v19.cjs
```
