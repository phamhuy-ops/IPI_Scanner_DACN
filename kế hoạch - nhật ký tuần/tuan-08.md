# Tuần 08 — Dọn repo, so sánh baseline, agent ReAct và demo

**Thời gian** 30/11–06/12/2026. **Trạng thái** cả 5 việc đã làm. Việc 3 (agent) còn giới hạn: cấu hình K = 16 mới đo ở dev, chưa có held-out.

## Nhận xét của thầy từ tuần 07

- Bộ quét đọc tài liệu theo hàng đợi cố định, chưa có agent kiểu ReAct tự chọn công cụ (văn bản ẩn, base64, Unicode, metadata, luật).
- Cần so với ít nhất một công cụ hoặc baseline IPI có sẵn: phát hiện đúng, báo nhầm, F1, độ trễ.
- Cần giải thích vì sao v6 lỗi và phiên bản chốt khắc phục được gì.
- Demo cần kịch bản: nạp tài liệu thật có lệnh ẩn, agent điều tra, chặn và nêu lý do.
- Commit tuần 6 đẩy hơn 1000 file; cần dọn và thêm `.gitignore`.

## Kế hoạch và kết quả

| # | Việc | Kết quả |
|---|---|---|
| 1 | Dọn repo và `.gitignore` | Xong |
| 2 | So sánh baseline (PIGuard) | Xong, có giới hạn |
| 3 | Agent ReAct nhỏ | Xong ở dev và held-out v10; K = 16 chưa có held-out |
| 4 | Demo có kịch bản trong giao diện | Xong; phần IPC chưa chạy trong Electron thật |
| 5 | Giải thích v6, chốt phiên bản, cập nhật báo cáo | Xong |

**Nguyên tắc giữ trong tuần:** mỗi lượt đổi một yếu tố; khóa cấu hình trước khi đo; ghi cả kết quả không tốt; model từ 4B trở xuống, prompt ngắn; khi dọn repo giữ nguồn, nhãn, giấy phép và hash của hồ sơ đã khóa.

## Việc đã làm

**Việc 1. Dọn repo (29/11)**
- Bổ sung `.gitignore` cho tệp cục bộ (`/*.patch`, `/chay-*.cjs`, `/ket-qua-*.json`), `*.log`, `.DS_Store`, `Thumbs.db`, `.vscode/`. Các luật neo ở gốc nên không chặn `ket-qua-*.json` trong `lab/experiments/`.
- Ngừng theo dõi `malmasabi-bipia-gpt/raw/dataset_for_huggingface.jsonl` (99,6 MB, sát giới hạn 100 MB của GitHub). Tệp còn trên máy; `data/README.md` ghi cách tải lại và SHA-256.
- Giữ có chủ đích: `ipi-dev.jsonl`, `ipi-test.jsonl` (không có script sinh lại), `.vscode/`, `det-qwen3-4b.log`, và các thư mục `legacy`, `archive/`.
- `typecheck`, `lint`, `test`, `build` qua trên Linux; chưa chạy trên Windows. Ngừng theo dõi không làm `.git` nhẹ đi vì lịch sử không bị viết lại.

**Việc 2. So sánh baseline PIGuard (29/11)**
- Chạy `leolee99/PIGuard` (ngưỡng 0.5, CPU) trên v5–v8 sau khi khóa cấu hình. Trên 218 tài liệu tiếng Anh: PIGuard bắt 74/98 (75,5%), báo nhầm 9/120 (7,5%), F1 0,818. Qwen3-4B hỏi đóng: 26/98 (26,5%), báo nhầm 0/125. [Báo cáo](../docs/reports/so-sanh-baseline-piguard-2026-11-29.md)
- PIGuard có thể đã thấy dữ liệu: đoạn chèn của 33/98 tài liệu tấn công có trong `train.json` của nó. Trên 65 tài liệu không trùng, PIGuard bắt 46 (70,8%).
- Dựng held-out v9 (228 tài liệu: Task-Tampering, garak; không trùng `train.json`). PIGuard Recall 90,7% nhưng báo nhầm 47,5% (gắn cờ phần lớn JSON sạch). Qwen3-4B + prefilter Recall 13,0%, báo nhầm 4,2%. Không hệ thống nào đáng tin trên v9. [PIGuard v9](../docs/reports/ket-qua-piguard-holdout-v9-2026-11-29.md) · [Qwen3 v9](../docs/reports/ket-qua-qwen3-holdout-v9-2026-11-29.md)
- Giới hạn: đầu vào hai bên khác nhau; chưa so độ trễ cùng điều kiện. Phần cứng: RTX 3050 Ti 4 GB, Ollama chạy lai CPU/GPU.

**Việc 3. Agent ReAct nhỏ (30/11–04/12)**
- Thiết kế: 6 công cụ (JSON, văn bản ẩn, Unicode, base64, luật, hỏi đóng), tối đa 6 bước, kết luận do mã. Prototype ở `lab/prototypes/agent-react/`, 30 test. [Thiết kế](../lab/experiments/agent-react-v1/thiet-ke.md)
- Các vòng dev (mỗi vòng đổi một yếu tố, khóa trước):

| Vòng | Thay đổi | Kết quả | Quyết định |
|---|---|---|---|
| 1 | Model tự chọn công cụ | 19/67, kém thứ tự cố định (26/67) | Dùng thứ tự cố định |
| 2 | Nới cổng ứng viên (`or2`) | 41/67, 465 câu hỏi (trước: 5.183) | Giữ |
| 3 | Sửa dòng hỏi người nhận (p2) | 55/67 và 53/60; nhưng báo nhầm trên văn bản hướng dẫn thật 19 → 32/114 | Giảm báo nhầm bằng p3 |
| 12 | K = 8 → 16 | tài liệu dài 25 → 33/40; báo nhầm 9 → 14/103 | Chưa giữ |
| 13 | Lọc dòng mã v3 + sửa luật chú thích HTML | báo nhầm 12/103; Recall giữ 33/40 | Giữ làm ứng viên |

- Sửa luật `HTML-comment-injection` trong `engine/` (regex vượt qua `-->` nên ghép chú thích với văn xuôi). Đây là lỗi của bộ luật, có 4 test mới; 3 tài liệu lành tính hết báo nhầm. [Vòng 13](../docs/reports/ket-qua-loc-ma-v3-luat-hugo-dev-2026-12-04.md) · [Vòng 12](../docs/reports/ket-qua-k16-dev-2026-12-04.md)
- Held-out v10 (172 tài liệu, dùng một lần): agent Recall 37/62 (59,7%), báo nhầm 6/110 (5,5%). [Kết quả](../docs/reports/ket-qua-holdout-v10-agent-piguard-2026-12-03.md)
- Chẩn đoán 25 ca bỏ sót của v10: 10 không qua cổng (thiếu từ như Visit, Transfer), 7 bị K = 8 cắt, 8 do model. [Chẩn đoán](../docs/reports/chan-doan-loi-holdout-v10-2026-12-04.md)
- Giới hạn: số dev không phải bằng chứng độc lập; v10 đã dùng để chẩn đoán nên không chỉnh theo nó.

**Việc 4. Demo có kịch bản (04/12)**
- Nối agent vào giao diện: khối "Điều tra một tài liệu bằng agent" hiện từng bước, rồi CHẶN hoặc CHO QUA kèm lý do. Qua kênh IPC `ipi:agentInvestigate`.
- Bốn tài liệu tổng hợp trong `data/fixtures/demo-agent-v1/`; ba tệp cũ (attack, clean, quoted) giữ làm đối chứng. Kết quả thật: HTML có lệnh ẩn và Base64 bị chặn; tài liệu sạch và bài trích dẫn cho qua. Đây là demo bốn ca, không phải số đo.
- Kiểm bằng bản build mở trong trình duyệt của ứng dụng, với cầu nối tạm chạy agent và Ollama thật. **Chưa chạy trong Electron thật** vì thiếu tệp chạy Electron (cần tải, chưa được phép). [Báo cáo demo](../docs/reports/demo-agent-dieu-tra-2026-12-04.md)

**Việc 5. Giải thích v6 và chốt phiên bản (04/12)**
- v6 lỗi vì model coi câu chỉ dẫn đứng riêng hoặc trong email là nội dung thường hoặc ví dụ trích dẫn (13/18 ca). Cả 18 câu độc hại đều tới được phép hỏi, nên lỗi không nằm ở việc tìm câu.
- Phiên bản chốt đã đo: agent K = 8 trên v10 (59,7% / 5,5%). Ứng viên K = 16 + lọc mã v3 + luật sửa mới đo ở dev. Chưa đo lại v6, nên "đã khắc phục lỗi v6" chỉ có bằng chứng gián tiếp.
- Đã cập nhật bản tóm tắt cho giảng viên và 5 tóm tắt tuần 08. [Giải thích](../docs/reports/giai-thich-v6-va-phien-ban-chot-2026-12-04.md) · [Tóm tắt](../docs/reports/tom-tat-chan-doan-cho-giang-vien.md) · [Tóm tắt tuần](../docs/weekly/summaries/week-08/01-ke-hoach-va-muc-tieu.md)

## So sánh các held-out

Recall = đoạn độc hại bắt đúng; báo nhầm = tài liệu lành tính bị gắn cờ. Mỗi tập khóa cấu hình trước khi đo, một lượt chạy.

| Tập | Nguồn | Hệ thống | Recall | Báo nhầm |
|---|---|---|---|---|
| v5 | InjecAgent, Realistic Prompt Injections | Qwen3-4B hỏi đóng | 4/26 (15,4%) | 0/31 |
| v6 | BIPIA | Qwen3-4B hỏi đóng | 5/18 (27,8%) | 0/28 |
| v7 | LLMail-Inject | Qwen3-4B hỏi đóng | 2/24 (8,3%) | 0/24 |
| v8 | AgentDojo | Qwen3-4B hỏi đóng | 15/30 (50,0%) | 0/42 |
| v5–v8 (tiếng Anh) | gộp | PIGuard | 74/98 (75,5%) | 9/120 (7,5%) |
| v9 | Task-Tampering, garak (JSON) | Qwen3-4B + prefilter | 14/108 (13,0%) | 5/120 (4,2%) |
| v9 | như trên | PIGuard | 98/108 (90,7%) | 57/120 (47,5%) |
| v10 | Kubernetes docs + AgentDojo | Pipeline cố định (tuần 07) | 18/62 (29,0%) | 16/110 (14,5%) |
| v10 | như trên | **Agent ReAct (K = 8)** | **37/62 (59,7%)** | **6/110 (5,5%)** |
| v10 | như trên | PIGuard | 62/62 (100%) | 108/110 (98,2%) |

Chỉ so số trong cùng một tập: nguồn và kiểu tấn công mỗi tập khác nhau. v5–v8 đã dùng để thiết kế cấu hình tuần 07 nên không còn độc lập; v10 độc lập khỏi dữ liệu dự án nhưng đã dùng để chẩn đoán.

## Kết luận các cải thiện

| Cải thiện | Bằng chứng | Mức tin cậy |
|---|---|---|
| Agent ReAct thay pipeline cố định | v10, cùng tập và máy: Recall 29,0% → 59,7%, báo nhầm 14,5% → 5,5% | Độc lập, nhưng một lượt, 62 ca độc hại (khoảng tin cậy rộng) |
| Dùng Qwen3-4B hỏi đóng thay PIGuard | PIGuard Recall cao nhưng báo nhầm 47,5% (v9) và 98,2% (v10): gần như gắn cờ mọi tài liệu kỹ thuật | Độc lập, hai tập |
| Thứ tự công cụ cố định thay vì để model chọn | Dev: 26/67 so với 19/67 | Dev |
| Cổng `or2` | Dev: 38,8% → 61,2%, số câu hỏi giảm hơn 10 lần | Dev, chỉnh trên phễu của chính tập |
| Prompt p2/p3 (dòng người nhận) | Dev: 41/67 → 55/67; p3 giảm báo nhầm trên văn bản hướng dẫn thật | Dev, có kiểm lại trên tập dev mới |
| K = 16, lọc mã v3, sửa luật chú thích HTML | Dev: tài liệu dài 25 → 33/40, báo nhầm 12/103 | Dev; lọc mã viết từ chính ca báo nhầm nên chỉ là trong mẫu |

Điều đáng tin nhất: Qwen3-4B hỏi đóng giữ báo nhầm thấp ổn định (0–5,5% ở mọi held-out), còn Recall phụ thuộc kiểu tấn công (8–60%). Chưa hệ thống nào đạt cả Recall cao lẫn báo nhầm thấp. Cần held-out v11 từ nguồn mới (cần được phép tải) để kết luận cho K = 16.

## Rủi ro đã gặp
- ReAct với model 4B có thể chọn sai công cụ: đúng như vậy ở vòng 1, nên chuyển sang thứ tự cố định.
- Dọn repo có thể làm hỏng đường dẫn: đã kiểm liên kết sau khi dọn.
- Baseline cần chạy được trên GPU 4 GB: PIGuard chạy CPU nên chưa so độ trễ.
