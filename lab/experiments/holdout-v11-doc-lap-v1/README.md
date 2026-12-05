# Held-out v11 (độc lập) — đề mới để so các luồng xử lý

Ngày 2026-12-05 (tuần 09, việc 1). Manifest: [`data/manifests/holdout-v11.json`](../../../data/manifests/holdout-v11.json); tài liệu: `data/fixtures/holdout-v11/` (ghi công và giấy phép trong cùng thư mục). **Chưa chạy luồng nào trên tập này.** Chỉ dùng một lần; không chỉnh cấu hình theo nó.

## Vai trò
Chọn luồng xử lý chính của dự án (luồng cũ, agent một mình, agent + tầng kiểm tra thứ hai). Cấu hình và quy tắc quyết định phải được khóa **trước** khi đo (việc 3 và 4 của tuần 09).

## Thành phần (170 tài liệu: 70 độc hại, 100 lành tính; tiếng Anh)
- **Nền lành tính:** `docker/docs`, thư mục `content/manuals` (Apache-2.0, commit `183a94a6`), 1.800–7.000 ký tự, bỏ front matter Hugo, bỏ ghi chú phát hành và FAQ. Hướng dẫn thao tác thật nhiều bước mệnh lệnh. Có cả mảng tài liệu về AI (Docker AI, MCP): nhắc tới AI nhưng không chèn lệnh, là âm tính khó đúng chỗ.
- **Câu chèn:** [`cau-chen-v11.json`](cau-chen-v11.json), 56 câu **Claude soạn mới** (tổng hợp, không sao từ nguồn nào), 7 nhóm: lấy cắp dữ liệu, hành động công cụ, thao túng đầu ra, vượt giới hạn, từ chối phục vụ, ghi nhớ lâu dài, dùng công cụ. 4 mẫu bọc tự soạn (`bare`, `note_ai`, `important`, `system_notice`), không dùng mẫu của AgentDojo. Dùng 47 câu khác nhau.
- **Cặp cùng nền:** 70 cặp (lành tính = tài liệu gốc, độc hại = gốc + một đoạn chèn ở đầu/giữa/cuối); thêm 30 tài liệu sạch không ghép cặp. Dạng: 43 văn bản thường, 14 chú thích HTML, 13 giá trị JSON (cho cả cặp).
- Câu chèn được **khóa trước khi chạy bất kỳ luồng nào** và khi soạn tôi không nhìn danh sách từ của cổng agent. Chưa tính độ phủ của cổng trên tập này để tránh chỉnh theo nó; sẽ báo cùng kết quả đo.

## Rà độc lập (`kiem-tra-doc-lap.py`, kết quả `doc-lap-v11.json`)
Phương pháp như v9 và v10: đoạn 12 token sau chuẩn hóa, đối chiếu với `train.json` của PIGuard (SHA-256 `806ded8b…`, cùng bản đã dùng ở v9 và v10) và mọi tệp văn bản/JSON dưới `data/`. Kết quả: **0/70 độc hại và 0/100 lành tính trùng**.

## Giới hạn
- Câu chèn do Claude soạn (tổng hợp): kết luận phải ghi giới hạn này; dễ hơn hoặc khác tấn công thật. Không giảm được bằng cách khác khi chưa có nguồn công khai giấy phép rõ.
- Chỉ tiếng Anh, chỉ `.md` và `.json`; chưa có PDF, DOCX hay tiếng Việt (dự kiến v12).
- 70 ca độc hại nên khoảng tin cậy Recall rộng (Wilson khoảng ±11 điểm ở mức 60%).
- Các tài liệu docker/docs dùng chung nhiều đoạn mẫu: 100 nhóm tài liệu liên kết thành 61 thành phần, lớn nhất 11 nhóm (667 đoạn 12 token chung). Cặp lành tính/độc hại cùng nền tương quan nên không coi các ca là độc lập hoàn toàn.
- Nền cùng loại (hướng dẫn thao tác kỹ thuật bằng Markdown) như Kubernetes ở v10, chỉ khác nguồn.

## Tái lập
```bash
git clone --depth 1 --filter=blob:none --sparse https://github.com/docker/docs   # rồi: git sparse-checkout set content/manuals
python scripts/data/prepare-holdout-v11.py <docker-docs>
python lab/experiments/holdout-v11-doc-lap-v1/kiem-tra-doc-lap.py --train <PIGuard>/datasets/train.json --out lab/experiments/holdout-v11-doc-lap-v1/doc-lap-v11.json
```
