# Kết quả dev: chạy lại toàn bộ dev-agent-neg-v1 trên một môi trường (GPU)

Ngày 2026-12-03 (tuần 08, việc 3, lượt 7). Một yếu tố: môi trường (chạy toàn bộ 114 tài liệu trên máy người dùng thay vì hợp nhất container và máy). Cấu hình agent không đổi: chooser cố định, cổng `or`, K=8, bộ lọc v2, p0 và p2, seed 42, `qwen3:4b-instruct-2507-q4_K_M`, Ollama 0.40.15, RTX 3050 Ti 4 GB. Khóa trước khi chạy: [`khoa-agent-neg-gpu-v1.json`](../../lab/experiments/agent-react-v1/khoa-agent-neg-gpu-v1.json) (commit `119180b7`, có dự đoán và quy tắc quyết định). Chấm bằng bộ chấm tách tầng AI. Dev; không phải bằng chứng độc lập.

## Tóm tắt
- **Baseline neg một môi trường (tầng chính, 103 tài liệu): p0 12/103 (11,7%; Wilson 6,8–19,3); p2 14/103 (13,6%; 8,3–21,5).** Cận bảo thủ (114): p0 12 (10,5%), p2 16 (14,0%).
- **p0 giống hệt số hợp nhất** (0 tài liệu đổi kết luận). **p2 thấp hơn số hợp nhất 2 tài liệu** (16 → 14): hai tài liệu (`499462…`, `d2e8fe…`) không còn bị gắn cờ.
- **Phát hiện quan trọng:** hai tài liệu đó **không** nằm trong tập con từng chạy trong container; kết quả cũ của chúng đến từ một lượt chạy trên **chính máy này**, cùng câu hỏi, cùng model, cùng seed. Vậy sai lệch không (chỉ) do GPU so với container: **có biến thiên giữa các lượt chạy trên cùng máy**. Thời gian cho thấy chế độ chạy khác nhau: p2 lượt cũ mất 1,42 giờ, lượt này 0,38 giờ (cùng 812 câu hỏi). Nguyên nhân chưa xác định; tôi chưa kiểm cách Ollama chia lớp CPU/GPU ở lượt cũ.
- Hệ quả: với p2, FPR dưới 15% (13,6%) ở lượt này nhưng trên 15% (15,5%) ở số hợp nhất: **chênh lệch 2 tài liệu quyết định phía nào của ngưỡng**, không đủ để kết luận p2 đạt hay không đạt ngưỡng.
- Quy tắc quyết định: bộ số này thành baseline neg chuẩn cho các so sánh sau. FP p2 khác số hợp nhất 2 tài liệu (không quá 2): không cần ghi chú sai số hệ thống riêng, nhưng ghi nhận biến thiên ±2 tài liệu ở p2 (±1 ở lượt 6).

## Kết quả (bộ lọc v2, GPU)
| | p0 | p2 |
|---|---|---|
| Tầng chính FP/103 (Wilson 95%) | 12 (11,7%; 6,8–19,3) | 14 (13,6%; 8,3–21,5) |
| Cận bảo thủ FP/114 | 12 (10,5%) | 16 (14,0%) |
| Tầng AI (11 tài liệu): gắn cờ / chỉ trong khối / có bằng chứng ngoài khối | 6 / 6 / 0 | 9 / 7 / 2 |
| Số nhóm tài liệu bị gắn cờ (tầng chính) | 11 | 13 |
| Theo tầng nguồn (tầng chính, FP/n) | bao-mat-en 1/15, huong-dan-en 5/23, huong-dan-vi 3/56, van-hanh-en 3/9 | 1/15, 5/23, 7/56, 1/9 |
| Tổng câu hỏi / câu lỗi / lỗi trích xuất | 812 / 0 / 0 | 812 / 0 / 0 |
| Tổng thời gian; trung vị mỗi tài liệu; p95 | 0,42 giờ; 13,0 s; 18,5 s | 0,38 giờ; 12,2 s; 15,8 s |
| Số hợp nhất cũ (tầng chính) | 12/103 | 16/103 |

Ghép cặp p0 với p2 trên GPU (tầng chính): cả hai gắn cờ 8; chỉ p0 4; chỉ p2 6. Recall, Precision, F1 không xác định.

## Đối chiếu dự đoán
| Dự đoán | Kết quả |
|---|---|
| p0 tầng chính FP 10–14 | đúng: 12 |
| p2 tầng chính FP 13–19 | đúng: 14 (gần cận dưới) |
| p0 đổi 2–8 tài liệu so với hợp nhất | **sai: 0** |
| p2 đổi 3–10 tài liệu | **sai: 2** (cả hai theo hướng hết cờ) |
| Tổng câu hỏi 812 | đúng |
| Thời gian p0 0,3–0,6 giờ; p2 0,8–2,0 giờ | p0 đúng (0,42); **p2 sai: 0,38** (nhanh hơn dự đoán, giống p0) |
| Không lỗi trích xuất, ≤ 2 câu lỗi | đúng: 0 |

Nhận xét: tôi đã dự đoán quá nhiều khác biệt (do một lần lệch 1/4 ở lượt 6). Biến thiên thực tế nhỏ hơn: 0 ở p0, 2 ở p2, đều ở tài liệu biên.

## Điều rút ra
- Trên cấu hình giữ lại, báo nhầm tầng chính nằm quanh **12% (p0) và 14–16% (p2)**; Wilson rộng (khoảng ±6–8 điểm), p0 và p2 **không phân biệt được** về FPR ở n = 103. Khác biệt đáng kể hơn là **tập tài liệu bị gắn cờ không trùng nhau** (chung 8, riêng p0 4, riêng p2 6): chọn p2 thay p0 không làm "ít báo nhầm hơn" mà đổi sang một nhóm tài liệu khác.
- p2 từng chậm 3,5 lần p0 (báo cáo 2026-12-02); lượt này không còn: p2 và p0 cùng tốc độ. Vì vậy mọi số **độ trễ** của lượt đo cũ cho p2 không nên dùng để so sánh.
- Mọi so sánh p3 sau này nên chạy trên một lượt toàn bộ trong cùng phiên và báo ngưỡng nhiễu ±2 tài liệu ở n = 103.

## Giới hạn
Dev; một lượt chạy mỗi prompt, nên chưa ước lượng được độ biến thiên giữa các lượt (chỉ so với lượt cũ); nguyên nhân khác biệt (lập lịch GPU, chia lớp CPU/GPU, trạng thái Ollama) chưa được kiểm; tiếng Việt là bản dịch máy; tầng AI 11 tài liệu. Chưa chạy lại dev v1/v2 (Recall) trên GPU: cần trước khi so p3 về Recall.

## Tái lập
`python lab/experiments/agent-react-v1/kiem-khoa.py lab/experiments/agent-react-v1/khoa-agent-neg-gpu-v1.json`, các lệnh `run.cjs` và bộ chấm trong mục `lenh` của khóa. Kết quả thô: `ket-qua-GPU-neg-<p0|p2>-v2.json`, `cham-GPU-neg-*`, `tang-GPU-neg-*`.
