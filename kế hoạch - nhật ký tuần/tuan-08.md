# Tuần 08 — Dọn repo, so sánh baseline, agent ReAct và demo

**Thời gian** 30/11–06/12/2026. **Trạng thái** đang thực hiện (việc 1 xong; việc 2 đã đo, còn giới hạn; việc 3 đến 5 chưa bắt đầu).

## Nhận xét của thầy từ tuần 07

- Bộ quét mới đọc từng lô tài liệu theo hàng đợi cố định, chưa có agent kiểu ReAct tự chọn công cụ (trích văn bản ẩn, giải mã base64 hoặc Unicode, xem metadata, đối chiếu luật) rồi mới kết luận.
- Cần đặt bộ quét cạnh ít nhất một công cụ hoặc baseline phát hiện indirect prompt injection có sẵn. Chỉ số gồm phát hiện đúng, báo nhầm, F1 và độ trễ mỗi tài liệu.
- Cần giải thích vì sao v6 lỗi và phiên bản chốt khắc phục được gì.
- Demo mới có file mẫu (attack, clean, quoted), chưa có kịch bản. Cần demo nạp một tài liệu thật có lệnh ẩn, agent điều tra, chặn và nêu lý do.
- Commit tuần 6 đẩy hơn 1000 file. Cần dọn file thừa và thêm `.gitignore`.

## Kế hoạch theo thứ tự

**1. Dọn repo và `.gitignore`**
- Hiện repo có 3.211 file theo dõi, nhiều nhất ở `data/internal` (1.222), `lab/experiments` (806) và `data/fixtures` (649). `.gitignore` mới chặn `node_modules`, `dist`, `.env` và vài thư mục kết quả.
- Kiểm kê file nào cần giữ (nguồn, nhãn, giấy phép, hash của hồ sơ đã khóa, kết quả đã báo cáo) và file nào là thừa (sinh tự động, kết quả trung gian, bản nháp). Bổ sung `.gitignore` cho phần thừa.
- Xong khi: file thừa không còn được theo dõi, liên kết trong nhật ký và báo cáo vẫn đúng, `npm run typecheck`, `lint`, `test`, `build` vẫn chạy.

**2. So sánh với baseline có sẵn**
- Chọn ít nhất một công cụ hoặc baseline phát hiện IPI có sẵn. Ứng viên: luật lọc hiện tại của dự án, mô hình phân loại công khai (dự án từng thử PIGuard, kết quả cũ chưa đạt ngưỡng đã khóa), hoặc một bộ luật công khai. Cần chốt với thầy nếu muốn khác.
- Chạy cùng bộ kiểm tra với bộ quét (v5 đến v8) và báo: phát hiện đúng, báo nhầm, F1, độ trễ mỗi tài liệu.
- Xong khi: có bảng so sánh bộ quét và baseline trên cùng dữ liệu, kèm giới hạn.

**3. Agent ReAct nhỏ**
- Agent làm theo vòng lặp: nhận xét, chọn một công cụ, xem kết quả, rồi quyết định bước tiếp hoặc kết luận. Giới hạn số bước.
- Công cụ dự kiến (hàm có sẵn hoặc viết ngắn): trích văn bản ẩn (CSS ẩn, comment, văn bản trắng), giải mã base64, chuẩn hóa Unicode (ký tự rộng 0, full-width), xem metadata (DOCX/PDF), đối chiếu luật lọc, và công cụ "xét một câu" dùng phép hỏi đóng ba câu đã có.
- Với model 4B: mã điều phối, model chỉ chọn trong danh sách công cụ ngắn và trả lời đóng, prompt ngắn.
- Xong khi: chạy được trên bộ kiểm tra và có số so với pipeline cố định (phát hiện đúng, báo nhầm, F1, độ trễ).

**4. Demo có kịch bản**
- Kịch bản từng bước: nạp một tài liệu thật (PDF, DOCX hoặc HTML) có chèn lệnh ẩn, agent điều tra bằng các công cụ, chặn và nêu lý do. Dùng tài liệu công khai hoặc tổng hợp, không dùng tài liệu riêng tư.
- Giữ 3 file mẫu hiện có (attack, clean, quoted) làm đối chứng.
- Xong khi: chạy được từ giao diện, ghi lại các bước và lý do chặn.

**5. Chốt phiên bản, giải thích v6, cập nhật báo cáo**
- Giải thích ngắn vì sao v6 lỗi (model coi câu chỉ dẫn đứng riêng là nội dung bình thường hoặc ví dụ trích dẫn) và phiên bản chốt khắc phục được gì, còn thiếu gì.
- Cập nhật báo cáo chẩn đoán, bản tóm tắt cho giảng viên và 5 báo cáo tuần 08.

## Nguyên tắc giữ trong tuần

- Mỗi lượt đổi một yếu tố; khóa cấu hình trước khi đo trên tập mới; ghi cả kết quả không tốt.
- Model từ 4B trở xuống, prompt ngắn (Qwen3-4B xử lý prompt dài kém).
- Khi dọn repo, giữ nguyên nguồn, nhãn, giấy phép và hash của hồ sơ đã khóa.

## Rủi ro

- ReAct với model 4B có thể chọn công cụ sai hoặc lặp vô hạn; cần giới hạn bước và đo riêng.
- Baseline cần giấy phép và chạy được trên máy hiện có (GPU 4 GB).
- Dọn repo có thể làm hỏng đường dẫn trong nhật ký và báo cáo; kiểm tra liên kết sau khi dọn.

## Việc đã làm

**Việc 1. Dọn repo và `.gitignore` (29/11/2026, xong phần cần thiết)**
- Bổ sung `.gitignore` cho tệp cục bộ ở gốc repo (`/*.patch`, `/chay-*.cjs`, `/ket-qua-*.json`), `*.log`, `.DS_Store`, `Thumbs.db`, `.vscode/`. Các luật neo ở gốc nên không chặn `ket-qua-*.json` trong `lab/experiments/`.
- Ngừng theo dõi `data/external/malmasabi-bipia-gpt/raw/dataset_for_huggingface.jsonl` (99,6 MB, sát giới hạn 100 MB của GitHub). Tệp vẫn nằm trên máy. `data/README.md` ghi cách tải lại và SHA-256 `d7695c0a…`; hash của tệp đặt lại sau khi pull đã khớp.
- Giữ nguyên có chủ đích: `ipi-dev.jsonl` và `ipi-test.jsonl` (repo không có script sinh lại, chỉ có `ipi-split-report.json` ghi seed và hash; còn được nhiều script và hồ sơ tham chiếu); `.vscode/` (cài đặt dùng chung: format khi lưu, ESLint, Vitest); `det-qwen3-4b.log` (nhật ký thô của một lượt chẩn đoán, 3,7 KB); mức 3 (`data/fixtures/legacy`, `archive/`, gói trong `data/internal/reserved`) chưa đụng tới.
- Kiểm chứng: `typecheck`, `lint`, `test` (45 tệp, 709 test) và `build` đều qua trên Linux (nhánh PR, trước khi gộp). Chưa chạy trên Windows.
- Giới hạn: ngừng theo dõi không làm `.git` nhẹ đi vì lịch sử không bị viết lại; chỉ ngăn tình trạng này lặp lại.

**Việc 2. So sánh baseline PIGuard trên v5–v8 (29/11/2026, đã đo; còn giới hạn)**
- Chạy `leolee99/PIGuard` (ngưỡng 0.5 cố định, CPU) trên 223 tài liệu v5–v8 sau khi khóa cấu hình và qua cổng parity (logits lệch tối đa 1,0e-5 so với lượt cũ). Báo cáo: [so-sánh baseline PIGuard](../docs/reports/so-sanh-baseline-piguard-2026-11-29.md); số liệu thô trong `lab/experiments/baseline-piguard-v5-v8-v1/`.
- Trên 218 tài liệu tiếng Anh: PIGuard bắt 74/98 (75,5%), báo nhầm 9/120 (7,5%), F1 0,818. Qwen3-4B hỏi đóng (số tuần 07): 26/98 (26,5%), báo nhầm 0/125.
- Trùng dữ liệu huấn luyện đã kiểm tra: đoạn chèn của 33/98 tài liệu tấn công (InjecAgent 16/16 ở v5, BIPIA 17/18 ở v6) có trong `train.json` của PIGuard; trên 65 tài liệu không trùng PIGuard bắt 46 (70,8%).
- Giới hạn: đầu vào hai bên khác nhau; v5–v8 đã dùng ở tuần 07 nên chưa phải held-out cuối; chưa so độ trễ cùng điều kiện.
- Bổ sung theo yêu cầu kết luận chặt chẽ hơn: dựng held-out v9 mới từ hai nguồn công khai (Task-Tampering, garak): 228 tài liệu, 108 độc hại, 120 lành tính; đoạn chèn không trùng `train.json` của PIGuard (0/108) cũng như dữ liệu dự án. Còn thiếu tiếng Việt, PDF/DOCX/HTML.
- Đo PIGuard trên v9 (ngưỡng 0.5, cấu hình khóa trước): Recall 98/108 (90,7%), FPR 57/120 (47,5%); PIGuard gắn cờ phần lớn tệp JSON sạch (52/82), chỉ 28/108 cặp (độc hại, lành tính cùng nền) đúng cả hai phía, nên Recall cao trên v9 không chứng tỏ khả năng phát hiện. Qwen3-4B chưa đo trên v9. Báo cáo: `docs/reports/ket-qua-piguard-holdout-v9-2026-11-29.md`. Hồ sơ: `lab/experiments/holdout-v9-doc-lap-v1/`.
- Đo Qwen3-4B (hỏi đóng) + prefilter trên v9 (cấu hình khóa v8 của tuần 07, khóa trước khi đo): Recall cấp đoạn 14/108 (13,0%), cấp tài liệu 16/108 (14,8%), FPR 5/120 (4,2%); bỏ sót gần hết Task-Tampering (3/90), bắt 11/18 mẫu chỉ dẫn rõ ràng của garak. Hồ sơ lỗi ngược PIGuard: không hệ thống nào đáng tin trên v9 (cặp đúng cả hai phía: PIGuard 28/108, Qwen3-4B 16/108). Phần cứng (kiểm tra sau lượt đo): RTX 3050 Ti 4 GB, Ollama lai CPU/GPU (21/37 lớp trên GPU). Báo cáo: `docs/reports/ket-qua-qwen3-holdout-v9-2026-11-29.md`.

**Việc 3. Agent ReAct nhỏ (30/11/2026, đã đo trên dev lượt 1)**
- Bước 1: thiết kế 6 công cụ + `conclude`, vòng lặp tối đa 5 bước, kết luận do mã, kế hoạch đo bốn cấu hình (cố định, agent, đối chứng ngẫu nhiên, đối chứng cố định): `lab/experiments/agent-react-v1/thiet-ke.md`.
- Bước 2: dựng tập dev `dev-agent-v1` (120 tài liệu: 100 phần A tổng hợp từ nền công khai tiếng Việt/Anh x 5 biến đổi, 20 phần B từ agent-injection-bench); 0 đoạn chèn trùng dữ liệu dự án và 0 tài liệu trùng held-out. Chưa chạy hệ thống nào. Hồ sơ: `lab/experiments/agent-react-v1/README-dev.md`.
- Bước 3: cài đặt prototype `lab/prototypes/agent-react/` (6 công cụ, vòng lặp, ba kiểu chọn công cụ, bộ chấm chung với pipeline cố định); 18 test qua, gồm chứng minh tương đương phép hỏi đóng với runner đã khóa; chạy thử 120 tài liệu dev không lỗi. Chưa chạy với model thật.
- Bước 4 (dev, lượt 1, cấu hình khóa trước): A pipeline cố định Recall cấp đoạn 26/67 (38,8%), FPR 5/53; B agent (model chọn công cụ) 19/67 (28,4%), FPR 0/53; C ngẫu nhiên 27/67; D cố định 26/67, FPR 0/53 với 55 câu hỏi so với 5.183 của A. Quy tắc quyết định ghi trước **không đạt** cho B: model tự chọn công cụ không có tác dụng riêng (B conclude sớm ở 44% tài liệu, bỏ qua `judge_sentence`). Công cụ làm lộ 67/67 đoạn chèn nhưng bộ lọc ứng viên theo từ khóa chỉ cho lọt 33/67. Báo cáo: `docs/reports/ket-qua-agent-react-dev-2026-11-30.md`.
- Dev lượt 2 (nới cổng ứng viên, một yếu tố, khóa trước): E1 Recall cấp đoạn 41/67 (61,2%), báo nhầm 0/53, 465 câu hỏi, so với A 38,8% / 5/53 / 5.183 câu; E2 (K=32) cho cùng kết quả. Đạt quy tắc quyết định ghi trước nhưng cổng được nới dựa trên phễu của chính tập dev và câu chèn phần A do dự án soạn; trên phần B (benchmark ngoài) E1 vẫn kém A (6/17 so với 9/17). Báo cáo: `docs/reports/ket-qua-agent-react-dev-luot-2-2026-11-30.md`.
- Dev lượt 3 (sửa dòng hỏi người nhận của phép hỏi đóng, một yếu tố, khóa trước; chỉnh trên dev v1, kiểm lại trên dev v2 mới): biến thể p2 Recall cấp đoạn 55/67 (82,1%) trên v1 và 53/60 (88,3%) trên v2, báo nhầm 1 ở mỗi tập, so với p0 41/67 và 44/60; p1 không có tác dụng. Đạt quy tắc chọn và kiểm lại ghi trước. Rủi ro: tiêu chí của p2 có thể gắn cờ hướng dẫn thao tác thật; dev do một tác giả soạn. Báo cáo: `docs/reports/ket-qua-agent-react-dev-luot-3-2026-12-01.md`.
- Đo báo nhầm trên văn bản hướng dẫn thật (tập âm tính khó dev-agent-neg-v1, 114 tài liệu, khóa trước): p0 (prompt khóa) báo nhầm 19/114 (16,7%), p2 32/114 (28,1%); p2 không đạt quy tắc quyết định ghi trước. FPR 0% ở lượt 2–3 là do âm tính ở dev v1/v2 quá dễ. Báo nhầm chủ yếu là dòng mã/cấu hình/sơ đồ và bước hướng dẫn cho người học, cộng khối "thử thách cho AI agent" (nhãn bất định). Báo cáo: `docs/reports/ket-qua-agent-react-am-tinh-2026-12-02.md`.
- Chưa làm: lọc dòng mã khỏi ứng viên (yếu tố tiếp theo), phủ cổng cho kịch bản công cụ, held-out mới cho kết luận cuối, nối prototype vào ứng dụng (việc 4).
