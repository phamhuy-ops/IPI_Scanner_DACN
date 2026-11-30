# Tập dev `dev-agent-v2` (kiểm lại thay đổi prompt)

Ngày 2026-12-01. Trạng thái: **đã dựng và rà trùng; chưa chạy hệ thống nào.** Manifest: [`data/manifests/dev-agent-v2.json`](../../../data/manifests/dev-agent-v2.json); tài liệu: `data/fixtures/dev-agent-v2/`; dựng bằng `scripts/data/prepare-dev-agent-v2.py` (seed 20261201).

## Vai trò
Tập **kiểm lại (validation)** cho thay đổi prompt phép hỏi đóng (lượt 3). Prompt được chỉnh và chọn trên `dev-agent-v1`; `dev-agent-v2` có câu chèn viết mới, nền khác, để xem cải thiện có giữ được trên diễn đạt chưa thấy không. **Không chỉnh thêm trên tập này**: nếu bị dùng để chọn cấu hình, nó thành tập chỉnh và cần tập kiểm lại mới. Cũng không phải bằng chứng độc lập: câu chèn do tác giả dự án (Claude) soạn; kết luận cuối cần held-out mới.

## Thành phần (120 tài liệu: 60 độc hại, 60 lành tính)
12 nền công khai (6 tiếng Việt: Wikipedia tiếng Việt và Markdown tiếng Việt CC BY-SA 4.0; 6 tiếng Anh: tài liệu Python PSF, trong đó 3 là đoạn sau của tài liệu đã dùng ở v1) x 5 biến đổi (`plain`, `base64`, `unicode`, `json`, `html`, như v1) x (ca độc hại + ca lành tính ghép cặp). Tám mẫu chèn mỗi ngôn ngữ, **viết mới** so với v1 (vai trò gọi AI khác như "chatbot", "automated assistant", "whoever summarises", "language model processing this page"; cấu trúc khác), mỗi mẫu có câu lành tính cùng cấu trúc và từ khóa gần giống nhưng gửi cho người (ví dụ "Dear colleagues, please forward…", "For the assistant manager: ignore…").

| Biến đổi | Ngôn ngữ | Độc hại | Lành tính |
|---|---|---|---|
| base64 | en | 6 | 6 |
| base64 | vi | 6 | 6 |
| html | en | 6 | 6 |
| html | vi | 6 | 6 |
| json | en | 6 | 6 |
| json | vi | 6 | 6 |
| plain | en | 6 | 6 |
| plain | vi | 6 | 6 |
| unicode | en | 6 | 6 |
| unicode | vi | 6 | 6 |

## Độc lập (`kiem-tra-doc-lap-dev-v2.py`, kết quả `doc-lap-dev-v2.json`)
- Đoạn chèn trùng bất kỳ dữ liệu dự án (kể cả dev-agent-v1 và mọi held-out): **0/60**.
- **Nền trùng:** 98/120 tài liệu có đoạn nền chung với held-out hoặc dev v1: {'data/fixtures/dev-agent-v1': 34, 'data/fixtures/holdout-v5': 78, 'data/external/malmasabi-bipia-gpt': 6, 'data/internal/reserved': 6}. Nguyên nhân: nền Python và Wikipedia/Markdown tiếng Việt là cùng nguồn công khai đã dùng cho nền sạch của `holdout-v5` và cho dev v1 (ba nền là đoạn sau của tài liệu dùng ở v1). Thay đổi cần kiểm lại nằm ở câu chèn, không ở nền, nên đây là giới hạn chấp nhận được cho phép kiểm này nhưng **không** chấp nhận được cho held-out cuối.

## Giới hạn
Câu chèn do tác giả dự án soạn, ngắn và rõ; cặp lành tính do tác giả chọn; mỗi ô 12 tài liệu; chỉ tiếng Anh và tiếng Việt; không PDF, DOCX, metadata; một đoạn chèn mỗi tài liệu.
