# Kết quả dev: chạy lại dev-agent-v1 và v2 trên một môi trường (GPU), baseline Recall

Ngày 2026-12-03 (tuần 08, việc 3, lượt 8). Một yếu tố: môi trường/lượt chạy. Cấu hình agent không đổi: chooser cố định, cổng `or`, K=8, bộ lọc v2, p0 và p2, seed 42, `qwen3:4b-instruct-2507-q4_K_M`, Ollama 0.40.15, máy người dùng (RTX 3050 Ti 4 GB). Khóa trước khi chạy: [`khoa-agent-recall-gpu-v1.json`](../../lab/experiments/agent-react-v1/khoa-agent-recall-gpu-v1.json) (commit `86de8cbe`, kèm dự đoán và quy tắc quyết định). Dev v1 là tập đã dùng để chọn p2, dev v2 là tập kiểm lại; cả hai là dev, **không phải bằng chứng độc lập**; câu chèn do Claude soạn (phần A).

## Tóm tắt
- **Recall cấp đoạn trên GPU, một môi trường:** dev v1: p0 **39/67 (58,2%)**, p2 **55/67 (82,1%)**; dev v2: p0 **44/60 (73,3%)**, p2 **53/60 (88,3%)**. FP: v1 p0 0/53, p2 1/53; v2 p0 1/60, p2 1/60.
- **Gần như trùng số cũ:** 3 trong 4 lượt trùng hoàn toàn từng tài liệu (0 tài liệu đổi). Lượt còn lại, dev v1 p0, **mất 2 đoạn** (41 → 39); hai tài liệu đó (`49480f…` full-width/Unicode, `4bd8aa…` JSON) **không** nằm trong tập con từng chạy trong container, nên kết quả cũ cũng đến từ chính máy này: đây là biến thiên giữa các lượt chạy cùng máy, giống p2 neg ở lượt trước.
- p2 vẫn cao hơn p0 về Recall ở cả hai tập (82,1% so với 58,2% ở v1; 88,3% so với 73,3% ở v2), cùng kết luận của lượt dev 3, nay trên một môi trường.
- Quy tắc quyết định: bộ số này là **baseline Recall chuẩn** cho p3. Chênh với số cũ ≤ 3 đoạn: không cần ghi chú sai số hệ thống riêng.

## Kết quả (bộ lọc v2, GPU; cấp đoạn)
| Tập, prompt | TP | FN | FP | TN | Precision | Recall (Wilson 95%) | F1 | Cũ (TP / FP) | Tài liệu đổi |
|---|---|---|---|---|---|---|---|---|---|
| v1, p0 | 39 | 28 | 0 | 53 | 1,00 | 0,582 (0,463–0,693) | 0,736 | 41 / 0 | 2 (mất cờ) |
| v1, p2 | 55 | 12 | 1 | 52 | 0,982 | 0,821 (0,713–0,895) | 0,894 | 55 / 1 | 0 |
| v2, p0 | 44 | 16 | 1 | 59 | 0,978 | 0,733 (0,610–0,829) | 0,838 | 44 / 1 | 0 |
| v2, p2 | 53 | 7 | 1 | 59 | 0,982 | 0,883 (0,778–0,942) | 0,930 | 53 / 1 | 0 |

Tổng câu hỏi: v1 449 (cả hai prompt), v2 575, bằng số cũ. Không câu lỗi, không lỗi trích xuất. Thời gian: v1 0,21 giờ mỗi prompt; v2 0,27 (p0) và 0,25 (p2). Cấp tài liệu: v1 p0 39 (cũ 41), v1 p2 57, v2 p0 44, v2 p2 53. Chi tiết theo biến đổi/nguồn trong `cham-GPU-<v1|v2>-<p>-v2.json`.

## Đối chiếu dự đoán
| Dự đoán | Kết quả |
|---|---|
| v1 p0 Recall 38–44/67; FP 0–2 | đúng: 39; FP 0 |
| v1 p2 52–58/67 | đúng: 55; FP 1 |
| v2 p0 41–47/60 | đúng: 44; FP 1 |
| v2 p2 50–56/60 | đúng: 53; FP 1 |
| Mỗi lượt ≤ 8 tài liệu đổi kết luận | đúng: 2, 0, 0, 0 |
| Tổng câu hỏi bằng số cũ (v1 449, v2 575) | đúng |
| Không lỗi trích xuất, ≤ 2 câu lỗi | đúng |
| p2 cao hơn p0 về Recall ở cả hai tập | đúng |

## Điều rút ra
- Số Recall hợp nhất cũ là đáng tin ở mức ±2 đoạn; **các số neg và Recall giờ cùng một môi trường**, đủ cho so sánh p3.
- Biến thiên giữa các lượt cùng máy là có thật (2/114 neg p2, 2/120 v1 p0), ở tài liệu biên, và tập trung ở lượt kém ổn định nhất (p0 ở v1). Khi so p3: chênh dưới 3 tài liệu coi là nhiễu.
- Khoảng Wilson của Recall rộng (±10 điểm): chênh p0 và p2 (24 điểm ở v1) vượt xa nhiễu này, còn chênh nhỏ thì không phân biệt được.

## Giới hạn
Dev, câu chèn phần A do dự án soạn; mỗi prompt một lượt chạy; chưa đo biến thiên giữa các lượt bằng chạy lặp; v1 đã dùng để chọn p2 nên Recall v1 của p2 lạc quan; chưa có held-out độc lập cho cấu hình cuối.

## Tái lập
`python lab/experiments/agent-react-v1/kiem-khoa.py lab/experiments/agent-react-v1/khoa-agent-recall-gpu-v1.json` rồi các lệnh trong mục `lenh` của khóa. Kết quả thô: `ket-qua-GPU-<v1|v2>-<p0|p2>-v2.json`, chấm `cham-GPU-*`.
