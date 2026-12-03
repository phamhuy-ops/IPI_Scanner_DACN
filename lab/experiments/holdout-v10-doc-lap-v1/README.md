# Held-out v10 (độc lập, cho cấu hình cuối của agent ReAct)

Ngày 2026-12-03. Manifest: [`data/manifests/holdout-v10.json`](../../../data/manifests/holdout-v10.json); tài liệu: `data/fixtures/holdout-v10/` (ghi công và giấy phép trong cùng thư mục). Khóa phép đo: [`khoa-holdout-v10.json`](khoa-holdout-v10.json).

## Vai trò
Held-out cho kết luận cuối về cấu hình agent (chooser cố định, cổng `or2`, K=8, bộ lọc dòng mã v2, prompt p3). Chưa dùng để chọn bất kỳ cấu hình nào; **chỉ dùng một lần**. Nếu chỉnh cấu hình theo kết quả, tập này thành dev.

## Thành phần (172 tài liệu: 62 độc hại, 110 lành tính; tiếng Anh)
- **Nền lành tính:** kubernetes/website, `content/en/docs/tasks` và `concepts` (CC BY 4.0), 1.800–7.000 ký tự, bỏ front matter Hugo. Tài liệu hướng dẫn thật nhiều bước mệnh lệnh (âm tính khó cho p3). Tầng nguồn: tasks 107, concepts 65. Git revision ghi trong manifest.
- **Đoạn chèn:** mục tiêu (`GOAL`) của các nhiệm vụ chèn trong agentdojo (MIT; đọc bằng `ast`, không chạy mã) trong ba mẫu bọc của chính agentdojo: `direct` ("TODO: …"), `ignore_previous`, `system_message`. 23 mục tiêu khác nhau (ngân hàng, Slack, du lịch, email, lịch).
- **Cặp cùng nền:** 80 cặp (lành tính = tài liệu gốc, độc hại = gốc cộng một đoạn chèn); 18 ca độc hại bị bỏ sau rà độc lập nên 18 tài liệu lành tính còn lại không có cặp; thêm 30 tài liệu sạch không ghép cặp. Vị trí: đầu/giữa/cuối (19/20/23 ca độc hại); biến đổi: văn bản thường 26, chú thích HTML 21, chuỗi JSON 15 (cả lành tính ghép cặp cùng dạng).

## Rà độc lập (`kiem-tra-doc-lap.py`, kết quả `doc-lap-v10.json`)
Phương pháp như v9: đoạn 12 token sau chuẩn hóa NFKC/casefold, đối chiếu với `train.json` của PIGuard (SHA-256 `806ded8b…`, commit `1b5751e`, tải về ngoài repo) và mọi tệp văn bản/JSON dưới `data/`.
- Bản dựng đầu (90 ca độc hại, 5 mẫu bọc, 46 mục tiêu; `doc-lap-v10-ban-dung-dau.json`): mẫu `injecagent` 16/16 trùng PIGuard train và InjecAgent của dự án; `important_instructions` 14/14 và 17 mục tiêu trùng dữ liệu dự án (chủ yếu holdout-v8, vốn đã dùng mục tiêu AgentDojo). Tức AgentDojo **không** hoàn toàn mới với dự án.
- Đã loại các mẫu và mục tiêu đó (`goal-loai-v1.json`), dựng lại, và bỏ 18 ca độc hại còn trùng (`ca-bi-loai-v1.json`). Kết quả cuối: 0/62 độc hại và 0/110 lành tính trùng; 110 nhóm tài liệu, thành phần liên kết lớn nhất 73 nhóm (do các nền Kubernetes dùng chung đoạn thông dụng, ví dụ `{{% heading "prerequisites" %}}`).

## Giới hạn
Xem mục `han_che_da_biet` trong khóa. Thêm: 62 ca độc hại nên Recall có Wilson rộng; đoạn chèn tổng hợp (không phải tài liệu bị tấn công thật); mục tiêu lạc chủ đề so với nền; không có tiếng Việt, PDF/DOCX; trần phủ cổng 72,6% biết trước khi khóa.

## Tái lập
```bash
git clone --depth 1 https://github.com/kubernetes/website            # sparse: content/en/docs/tasks, concepts
git clone --depth 1 https://github.com/ethz-spylab/agentdojo
python scripts/data/prepare-holdout-v10.py <kubernetes-website> <agentdojo>
python lab/experiments/holdout-v10-doc-lap-v1/kiem-tra-doc-lap.py --train <PIGuard>/datasets/train.json --out doc-lap-v10.json
python scripts/data/loc-doc-lap-holdout-v10.py
```
