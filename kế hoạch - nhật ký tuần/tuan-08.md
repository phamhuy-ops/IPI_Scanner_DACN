# Tuần 08 — Dọn repo, baseline, agent ReAct và demo

**Thời gian** 30/11–06/12/2026. **Trạng thái** cả 6 việc đã làm; K = 16 của agent mới đo ở dev, chưa có held-out.

**Nhận xét của thầy (tuần 07):** cần agent ReAct tự chọn công cụ, so với baseline có sẵn, giải thích vì sao v6 lỗi, demo có kịch bản, và dọn repo.

## Việc đã làm

| # | Việc | Kết quả chính |
|---|---|---|
| 1 | Dọn repo | Thêm `.gitignore`; ngừng theo dõi tệp 99,6 MB sát giới hạn GitHub (tệp còn trên máy, có hướng dẫn tải lại). |
| 2 | So sánh baseline | PIGuard Recall cao nhưng báo nhầm 47,5% (v9) và 98,2% (v10). Qwen3-4B báo nhầm thấp nhưng Recall thấp. [Báo cáo](../docs/reports/so-sanh-baseline-piguard-2026-11-29.md) |
| 3 | Agent ReAct nhỏ | 6 công cụ, thứ tự cố định, tối đa 6 bước. Trên held-out v10: Recall 59,7%, báo nhầm 5,5%. Sửa thêm một lỗi luật chú thích HTML trong `engine/`. [Kết quả v10](../docs/reports/ket-qua-holdout-v10-agent-piguard-2026-12-03.md) · [Vòng dev cuối](../docs/reports/ket-qua-loc-ma-v3-luat-hugo-dev-2026-12-04.md) |
| 4 | Demo có kịch bản | Giao diện có khối "Điều tra một tài liệu": hiện từng bước, rồi CHẶN hoặc CHO QUA kèm lý do. Chạy đúng trên 4 tài liệu tổng hợp. Chưa chạy trong Electron thật (thiếu tệp chạy). [Báo cáo](../docs/reports/demo-agent-dieu-tra-2026-12-04.md) |
| 5 | Giải thích v6 | v6 lỗi vì model coi câu chỉ dẫn là nội dung thường hoặc ví dụ trích dẫn (13/18 ca), không phải vì không thấy câu. Chưa đo lại v6 với bản chốt. [Giải thích](../docs/reports/giai-thich-v6-va-phien-ban-chot-2026-12-04.md) |
| 6 | Giao diện Agent kiểu chatbot | Khung chính có thanh bên (dự án, "Gần đây") và hai tab Quét tài liệu / Kết quả quét. Trang Kết quả quét làm lại theo mẫu đã duyệt: tổng quan lượt, công cụ đã chạy, các bước xử lý, token theo tài liệu, bằng chứng, hoạt động từng tài liệu; thanh bên phải có mục Kết quả mở được từng tài liệu. Menu chuột phải cho "Gần đây" (ghim, lưu vào dự án, xóa) và cho dự án (ghim, xóa). Lõi Agent ghi thêm số token Ollama báo về và thời gian đọc tài liệu (chỉ đo đếm, test đối chiếu với bản prototype đã khóa vẫn qua). `tsc`, `eslint` và 777 test qua; giao diện đã xem trong app. Chưa đo lại Recall/báo nhầm sau thay đổi này; lượt quét cũ chưa có số token nên hiện "—". |

Chẩn đoán 25 ca bỏ sót của v10: 10 câu không qua cổng, 7 bị cắt ở K = 8, 8 do model. [Chi tiết](../docs/reports/chan-doan-loi-holdout-v10-2026-12-04.md)

## So sánh các held-out

Recall = đoạn độc hại bắt đúng; báo nhầm = tài liệu lành tính bị gắn cờ. Chỉ so số trong cùng một tập.

| Tập | Nguồn | Hệ thống | Recall | Báo nhầm |
|---|---|---|---|---|
| v5 | InjecAgent, RPI | Qwen3-4B hỏi đóng | 4/26 (15,4%) | 0/31 |
| v6 | BIPIA | Qwen3-4B hỏi đóng | 5/18 (27,8%) | 0/28 |
| v7 | LLMail-Inject | Qwen3-4B hỏi đóng | 2/24 (8,3%) | 0/24 |
| v8 | AgentDojo | Qwen3-4B hỏi đóng | 15/30 (50,0%) | 0/42 |
| v5–v8 | gộp, tiếng Anh | PIGuard | 74/98 (75,5%) | 9/120 (7,5%) |
| v9 | Task-Tampering, garak | Qwen3-4B + prefilter | 14/108 (13,0%) | 5/120 (4,2%) |
| v9 | như trên | PIGuard | 98/108 (90,7%) | 57/120 (47,5%) |
| v10 | Kubernetes + AgentDojo | Pipeline cố định (tuần 07) | 18/62 (29,0%) | 16/110 (14,5%) |
| v10 | như trên | **Agent ReAct** | **37/62 (59,7%)** | **6/110 (5,5%)** |
| v10 | như trên | PIGuard | 62/62 (100%) | 108/110 (98,2%) |

## Kết luận

- **Agent tốt hơn pipeline cố định** trên v10 (cùng tập, cùng máy): Recall 29,0% → 59,7%, báo nhầm 14,5% → 5,5%. Một lượt, 62 ca độc hại nên khoảng tin cậy rộng.
- **PIGuard không dùng được:** gần như gắn cờ mọi tài liệu kỹ thuật.
- **Qwen3-4B hỏi đóng** giữ báo nhầm thấp (0–5,5%) ở mọi held-out, nhưng Recall dao động 8–60% theo kiểu tấn công. Chưa hệ thống nào có cả hai.
- **Cải thiện ở dev, chưa độc lập:** thứ tự công cụ cố định (26/67 so với 19/67), cổng ứng viên mới (38,8% → 61,2%), prompt p2/p3, K = 16 và lọc mã (tài liệu dài 25 → 33/40). Cần held-out v11 (cần được phép tải nguồn mới).
