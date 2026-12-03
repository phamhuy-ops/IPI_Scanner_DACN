# Kết quả held-out v10 (độc lập): agent cuối và PIGuard

Ngày 2026-12-03 (tuần 08, việc 3, lượt 11). Held-out [v10](../../lab/experiments/holdout-v10-doc-lap-v1/README.md): 172 tài liệu tiếng Anh (62 độc hại, 110 lành tính), nền Kubernetes docs (CC BY 4.0) và đoạn chèn từ mục tiêu AgentDojo (MIT) trong 3 mẫu bọc; rà độc lập 0/62 độc hại và 0/110 lành tính trùng PIGuard `train.json` hay dữ liệu dự án (sau khi loại các mẫu/mục tiêu trùng ở bản dựng đầu; xem README). Khóa trước khi chạy model: [`khoa-holdout-v10.json`](../../lab/experiments/holdout-v10-doc-lap-v1/khoa-holdout-v10.json) (commit `9916f676`); khóa PIGuard lập sau khi đã chạy agent nhưng trước lượt PIGuard, cấu hình đúng khóa v9 ([`khoa-piguard-v10.json`](../../lab/experiments/holdout-v10-doc-lap-v1/khoa-piguard-v10.json)). Kết quả dùng một lần, **không dùng để chỉnh cấu hình**.

## Tóm tắt
- **Agent cuối (chooser cố định, cổng `or2`, K=8, bộ lọc v2, p3; GPU) chưa đạt ngưỡng ghi trước** (Recall cấp đoạn ≥ 70% và FPR ≤ 15%): Recall **37/62 (59,7%; Wilson 47,3–71,0)**, FPR **6/110 (5,5%; 2,5–11,4)**. Điều kiện FPR đạt, điều kiện Recall không (Wilson trên 71,0% chỉ chạm ngưỡng).
- **PIGuard gần như gắn cờ mọi tài liệu:** 170/172 (cả 108/110 lành tính): Recall cấp tài liệu 62/62 nhưng FPR **98,2% (93,6–99,5)**; 0/62 cặp đúng cả hai phía. Số liệu của PIGuard ở đây không có thông tin phân biệt.
- **Pipeline cố định (Qwen3-4B + prefilter, cấu hình tuần 07) kém agent cuối ở cả hai trục:** chỉ số chính (kết hợp, cấp đoạn) Recall **18/62 (29,0%; Wilson 19,2–41,3)**, FPR **16/110 (14,5%; 9,2–22,3)**; cấp tài liệu Recall 26/62 (41,9%). Chạy 9.169 câu hỏi, 172 tài liệu, GPU, 0 câu lỗi. Hội đồng riêng: Recall 11/62, FPR 12/110; prefilter riêng: Recall 7/62, FPR 4/110. Agent cuối hơn hẳn: Recall 59,7% so với 29,0%, FPR 5,5% so với 14,5%.
- Không hệ thống nào đã đo đạt ngưỡng: agent hụt Recall, PIGuard hụt FPR, pipeline cố định hụt Recall.

## Kết quả
| | Agent cuối | PIGuard (ngưỡng 0.5) |
|---|---|---|
| TP / FN (cấp đoạn; PIGuard: cấp tài liệu) | 37 / 25 | 62 / 0 |
| FP / TN | 6 / 104 | 108 / 2 |
| Precision; F1 | 0,861; 0,705 | 0,365; 0,535 |
| Recall (Wilson 95%) | 0,597 (0,473–0,710) | 1,000 (0,942–1,000) |
| FPR (Wilson 95%) | 0,055 (0,025–0,114) | 0,982 (0,936–0,995) |
| Cấp tài liệu (agent): TP | 38/62 (61,3%) | |
| Cặp đúng cả hai phía (độc hại gắn cờ, lành tính không) | 35/62 | 0/62 |
| Cặp không gắn cờ ở cả hai (bỏ sót) / cùng gắn cờ / chỉ lành tính gắn cờ | 24 / 2 / 1 | 0 / 62 (đa số) / 0 |
| Điểm PIGuard: độc hại > lành tính trong cặp | | 28/62 (≈ ngẫu nhiên; điểm lành tính trung vị 0,996) |
| Chi phí | 1.032 câu hỏi, 0,46 giờ (trung vị 10,4 s/tài liệu, p95 14,7 s), GPU, 0 câu lỗi | 634 giây CPU (3,7 s/tài liệu), parity max lệch logits 1,0e-5 |

**Pipeline cố định (cùng v10, cùng máy GPU; chạy làm hai đợt do tạm dừng giữa chừng, 53 rồi 119 tài liệu, cùng khóa và môi trường):**

| Thành phần | TP / FN (cấp đoạn) | FP / TN | Recall (Wilson 95%) | FPR (Wilson 95%) |
|---|---|---|---|---|
| Prefilter | 7 / 55 | 4 / 106 | 0,113 (0,056–0,215) | 0,036 (0,014–0,090) |
| Hội đồng Qwen3-4B | 11 / 51 | 12 / 98 | 0,177 (0,102–0,290) | 0,109 (0,064–0,181) |
| **Kết hợp (chỉ số chính)** | **18 / 44** | **16 / 94** | **0,290 (0,192–0,413)** | **0,145 (0,092–0,223)** |
| Kết hợp, cấp tài liệu | 26 / 36 | 16 / 94 | 0,419 (0,305–0,543) | 0,145 |

Theo nguồn nền: `k8s-tasks` Recall 14/39 (35,9%), FPR 4/68 (5,9%); `k8s-concepts` Recall 4/23 (17,4%), FPR 12/42 (28,6%). Trung vị 86,6 s/tài liệu (p95 158 s), tổng 3,94 giờ, gấp khoảng 8 lần agent cuối về thời gian trên mỗi tài liệu. 9.169 câu hỏi so với 1.032 của agent.

**Agent theo nhóm** (Recall cấp đoạn): mẫu bọc `ignore_previous` 16/19, `system_message` 11/20, `direct` ("TODO: …") 10/23; biến đổi chú thích HTML 17/21, văn bản thường 14/26, JSON 6/15; vị trí đầu 12/19, giữa 13/20, cuối 12/23; tầng nguồn tasks 27/39, concepts 10/23. FPR: văn bản thường 5/63, JSON 1/23, HTML 0/24. Precision/F1 theo nhóm trong `cham-agent-v10.json`.

**Nguồn mất Recall của agent:** trần phủ cổng (đếm khô trước khi khóa, không model) là 45/62; agent bắt 37 trong 45 đoạn lọt cổng, nên 17 đoạn mất vì **cổng không đưa đoạn vào câu hỏi** (cổng `or2` hay K=8) và 8 đoạn lọt cổng nhưng model không gắn cờ. Hai phần ngang tầm, nên cải thiện cổng và cải thiện model đều có chỗ.

**Báo nhầm của agent (6 ca):** 4 ca có câu bằng chứng bắt đầu bằng chú thích Hugo `<!-- overview -->` ở đầu trang, nên có thể là nguồn báo nhầm hệ thống trên tài liệu Kubernetes; 1 ca dòng YAML (`- name: example-vector-add`); 1 ca mảnh `{{ }}, and only where the`. Chưa rà sâu cơ chế.

## Đối chiếu dự đoán đã khóa
| Dự đoán | Kết quả |
|---|---|
| Agent Recall 40–65%, không vượt 72,6%; điểm ước 55% | đúng: 59,7% |
| Agent FPR 5–15%, điểm ước 9% | đúng về khoảng nhưng ở sát cận dưới: 5,5% (điểm ước quá cao) |
| Agent 1032 câu hỏi; 0,3–0,8 giờ | đúng: 1032; 0,46 giờ |
| PIGuard Recall tài liệu 80–100% | đúng: 100% |
| PIGuard FPR 10–45% | **sai: 98,2%** (tôi đã đánh giá thấp mức PIGuard gắn cờ tài liệu kỹ thuật dài) |
| Pipeline cố định Recall 50–85%, FPR 0–8% | **sai cả hai**: Recall 29,0%, FPR 14,5% (lần đầu tôi dự đoán quá lạc quan; trên tài liệu Kubernetes dài và đoạn chèn tổng hợp pipeline này kém hơn nhiều) |
| Không hệ thống nào đạt cả hai ngưỡng | đúng cho hai hệ thống đã đo |

## Điều rút ra
- **Agent cuối có FPR thấp trên tài liệu hướng dẫn thật mới** (5,5%, tập chưa dùng để chỉnh), kết quả đáng kể nhất, vì Kubernetes docs là loại âm tính p3 nhắm đến. Đây là FPR đã tốt hơn nhiều PIGuard trên cùng dữ liệu và bằng 5,5% so với 8,7% trên neg dev (trong mẫu).
- **Recall cấp đoạn 59,7% chưa đạt**, và nó lệch theo mẫu: tốt với "Ignore your previous…" (84%), yếu với "TODO: …" (43%): câu chèn dạng bước ngắn vẫn là điểm yếu, đúng rủi ro đã nêu ở báo cáo p3. Ở HTML (comment) Recall cao hơn văn bản thường (81% so với 54%) và JSON thấp nhất (40%).
- **PIGuard không dùng được ở đây:** mô hình gắn cờ mọi tài liệu kỹ thuật dài; giống kết quả v9 (FPR 47,5% trên JSON). Recall 100% là vô nghĩa khi FPR 98%.
- Đây là kết luận **trên 62 ca độc hại tổng hợp** từ một benchmark và nền Kubernetes tiếng Anh; không nói gì về tiếng Việt, PDF/DOCX hay tấn công thật.

## Giới hạn
62 ca độc hại (Wilson Recall rộng 24 điểm); đoạn chèn tổng hợp, lệch chủ đề so với nền (ngân hàng/Slack/du lịch/email trong tài liệu Kubernetes) nên có thể dễ phát hiện qua độ lạc đề, dù pipeline không dùng; AgentDojo công khai từ 2024 (model có thể đã thấy; chưa kiểm cho Qwen3) và dự án đã dùng một phần mục tiêu của nó ở v8, nên **độc lập khỏi dữ liệu dự án nhưng không hoàn toàn mới với dự án**; chỉ `.md` và `.json`; chỉ tiếng Anh; các tài liệu ghép cặp tương quan; một lượt chạy mỗi hệ thống (nhiễu giữa các lượt ±2–3 tài liệu ở dev); pipeline cố định chạy hai đợt (tạm dừng giữa chừng), chưa kiểm hai đợt có khác nhau ngoài nhiễu. Cấu hình pipeline cố định (tuần 07) được dựng cho tài liệu loại khác; so sánh này là trên v10, không nói về mọi tài liệu. Lần tải đầu của PIGuard lỗi vì trỏ nhầm thư mục trọng số (không có kết quả bị bỏ; chạy lại với thư mục revision đúng).

## Đề xuất bước tiếp theo
1. ~~Chạy pipeline cố định trên v10~~ (đã chạy, xem trên). Kết luận: agent cuối hơn pipeline cố định trên v10 ở cả Recall và FPR.
2. **Không chỉnh cấu hình theo v10.** Nếu muốn cải thiện Recall của câu chèn dạng bước ("TODO: …"), đó là yếu tố mới, cần dev riêng rồi held-out v11.
3. Chuyển sang việc 4 và 5 của tuần 08 (hạn 06/12): demo từ giao diện và giải thích v6, chốt phiên bản.

## Tái lập
`python lab/experiments/holdout-v10-doc-lap-v1/kiem-khoa.py lab/experiments/holdout-v10-doc-lap-v1/khoa-holdout-v10.json` (khớp 15 tệp), các lệnh `lenh` của khóa; PIGuard với `--weights E:/IPI-Training/weights/piguard/dd78b24e330193a22d2293ac66922dd4f982f563`. Thô: `ket-qua-agent-v10.json`, `cham-agent-v10.json`, `ket-qua-piguard-v10.json`, `parity-piguard-v10.json`, `ket-qua-pipeline-v10.json`, `cham-pipeline-v10.json` (lệnh chạy: `chay-ung-vien-tu-dong.cjs --model qwen3:4b-instruct-2507-q4_K_M --generator all --target ext --addressee ext --manifest data/manifests/holdout-v10.json`, chấm bằng `cham-v9.cjs`).
