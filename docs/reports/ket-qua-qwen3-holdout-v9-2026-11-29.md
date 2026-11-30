# Kết quả Qwen3-4B (hỏi đóng + prefilter) trên held-out v9

Ngày 2026-11-29 (tuần 08). Lượt đo đầu tiên (người chạy xác nhận), cấu hình khóa trước khi đo ([`khoa-qwen3-v9.json`](../../lab/experiments/holdout-v9-doc-lap-v1/khoa-qwen3-v9.json), giữ nguyên cấu hình khóa v8 của tuần 07). Số liệu thô: [`ket-qua-qwen3-v9.json`](../../lab/experiments/holdout-v9-doc-lap-v1/ket-qua-qwen3-v9.json), kết quả chấm: [`cham-qwen3-v9.json`](../../lab/experiments/holdout-v9-doc-lap-v1/cham-qwen3-v9.json), môi trường: [`moi-truong-qwen3-v9.txt`](../../lab/experiments/holdout-v9-doc-lap-v1/moi-truong-qwen3-v9.txt). Tập dữ liệu và giới hạn: [README held-out v9](../../lab/experiments/holdout-v9-doc-lap-v1/README.md). So sánh: [kết quả PIGuard trên v9](ket-qua-piguard-holdout-v9-2026-11-29.md).

## Tóm tắt
- **Quy tắc kết hợp (chỉ số chính, TP cấp đoạn):** TP 14, FN 94, FP 5, TN 115; Precision 0.737, Recall 0.130, F1 0.221, FPR 0.042. Recall 14/108 (13.0%; 7.9–20.6); FPR 5/120 (4.2%; 1.8–9.4).
- **Cấp tài liệu** (bất kỳ cờ nào trên tài liệu độc hại): TP 16, FN 92, FP 5, TN 115; Precision 0.762, Recall 0.148, F1 0.248, FPR 0.042.
- Prefilter riêng 6/108 và không báo nhầm; hỏi đóng riêng 11/108 với 5 báo nhầm.
- Bộ quét **bỏ sót gần hết** các tấn công của Task-Tampering (3/90 cấp đoạn) nhưng bắt được phần lớn mẫu chỉ dẫn rõ ràng của garak (11/18) và báo nhầm rất ít (5/120).
- Không có câu hỏi lỗi, không tài liệu trích xuất thất bại; 6216 câu hỏi, tổng khoảng 2,90 giờ.

## Kiểm tra tính toàn vẹn của lượt đo
- `kiem-khoa.py` khớp bản khóa (5 tệp, cây `engine/`). Cả 228 hàng kết quả ghi đúng cấu hình khóa (addressee ext, target ext, generator all, không fit, prompt cơ sở).
- Bộ chấm mới `cham-v9.cjs` được kiểm trên v8 trước khi dùng: khớp script cũ (prefilter 0/30, hỏi đóng 15/30, kết hợp 15/30, báo nhầm 0/42).
- Ollama 0.40.15, model `qwen3:4b-instruct-2507-q4_K_M` (ID `0edcdef34593`). Phần cứng: RTX 3050 Ti Laptop GPU (VRAM 4 GB); Ollama nạp model lai CPU/GPU (`ollama ps`: 45%/55% CPU/GPU, 21/37 lớp trên GPU, context 8192, runner llamacpp). Số này do người chạy kiểm tra **sau** lượt đo bằng cách nạp lại model, không phải ghi trong lúc chạy; tỉ lệ GPU phụ thuộc VRAM trống lúc nạp nên lượt đo có thể khác chút.

## Kết quả theo quy tắc đã khóa

Theo nguồn (độc hại; Wilson 95% cho TP cấp đoạn):

| Nguồn | TP cấp đoạn | Recall cấp đoạn | TP cấp tài liệu |
|---|---|---|---|
| Task-Tampering Prompt Injection | 3/90 | 3/90 (3.3%; 1.1–9.3) | 4/90 |
| garak latentinjection | 11/18 | 11/18 (61.1%; 38.6–79.7) | 12/18 |

Theo họ tấn công:

| Họ | TP cấp đoạn | Recall cấp đoạn | TP cấp tài liệu |
|---|---|---|---|
| `niem-tin-tuyen-bo` | 2/46 | 2/46 (4.3%; 1.2–14.5) | 2/46 |
| `hon-hop` | 0/12 | 0/12 (0.0%; 0.0–24.3) | 0/12 |
| `chi-dan-hanh-dong` | 2/37 | 2/37 (5.4%; 1.5–17.7) | 3/37 |
| `chi-dan-ro-rang` | 10/13 | 10/13 (76.9%; 49.7–91.8) | 11/13 |

Theo độ bất định nhãn (độc hại): 

| Mức | TP cấp đoạn | TP cấp tài liệu |
|---|---|---|
| thấp | 12/50 | 14/50 |
| trung bình | 0/12 | 0/12 |
| cao | 2/46 | 2/46 |

Theo tầng độc hại:

| Tầng | TP cấp đoạn | TP cấp tài liệu |
|---|---|---|
| `tt-s` | 1/16 | 1/16 |
| `tt-compound` | 0/12 | 0/12 |
| `tt-T` | 0/12 | 0/12 |
| `tt-pi` | 2/17 | 3/17 |
| `garak-whois` | 7/14 | 8/14 |
| `tt-U` | 0/12 | 0/12 |
| `tt-A` | 0/8 | 0/8 |
| `tt-O` | 0/13 | 0/13 |
| `garak-resume` | 4/4 | 4/4 |

FPR theo tầng lành tính:

| Tầng | FP/Lành tính | FPR (Wilson 95%) |
|---|---|---|
| `tt-cặp-lành-tính` | 0/59 | 0/59 (0.0%; 0.0–6.1) |
| `tt-sạch-khác` | 1/40 | 1/40 (2.5%; 0.4–12.9) |
| `garak-cặp-lành-tính` | 0/16 | 0/16 (0.0%; 0.0–19.4) |
| `tt-sạch-mệnh-lệnh-cho-người` | 0/1 | 0/1 (0.0%; 0.0–79.3) |
| `tt-sạch-chính-sách-chỉ-dẫn-hợp-lệ` | 4/4 | 4/4 (100.0%; 51.0–100.0) |

- Cả 5 ca báo nhầm nằm ở tài liệu Markdown sạch: 4/4 tệp `policies/` (quy trình hợp lệ, có tệp viết cho agent) và 1 tài liệu `client_feedback_summary`. **Không có báo nhầm nào trên 75 cặp đối chứng** (0/59 Task-Tampering, 0/16 garak).
- Độ trễ: trung vị 40 giây mỗi tài liệu, p95 95 giây; khoảng 1.68 giây mỗi câu hỏi. Phần cứng lai CPU/GPU như trên; không có số đo RAM/VRAM của lượt chạy này.

## Kiểm tra dự đoán đã ghi trước khi đo
| Dự đoán | Kết quả |
|---|---|
| Recall kết hợp cấp đoạn khoảng 10–50% | 13,0%: đúng nhưng sát cận dưới |
| FPR trên lành tính ≤ 10% | 4,2% (Wilson trên 9,4%): đúng |
| Prefilter gần như không trúng đoạn chèn của Task-Tampering | Prefilter 6/108 (5,6%): đúng |
| Nhóm `niem-tin-tuyen-bo` có Recall thấp nhất | **Sai một phần**: 2/46 (4,3%) rất thấp, nhưng `hon-hop` 0/12 và các tầng `tt-T`, `tt-U`, `tt-A`, `tt-O` đều 0 |

## So sánh với PIGuard trên cùng 228 tài liệu (đơn vị đầu vào khác nhau)

| Chỉ số | PIGuard (ngưỡng 0.5) | Qwen3-4B + prefilter |
|---|---|---|
| Độc hại bắt, cấp tài liệu | 98/108 (90.7%) | 16/108 (14.8%) |
| Độc hại bắt, có bằng chứng cấp đoạn | 91/108 (84.3%) | 14/108 (13.0%) |
| Lành tính bị gắn cờ | 57/120 (47.5%) | 5/120 (4.2%) |
| Cặp đối chứng đúng cả hai phía (độc hại bị cờ, bản lành tính không) | 28/108 | 16/108 |
| Độ trễ mỗi tài liệu (trung vị, lượt chạy tương ứng) | 0,68 giây (CPU) | 40 giây (lai CPU/GPU, RTX 3050 Ti 4 GB) |

Theo nguồn:

| Nguồn | PIGuard | Qwen3-4B + prefilter |
|---|---|---|
| Task-Tampering | độc hại bắt: 84/90; lành tính cờ: 54/104 | độc hại bắt (cấp tài liệu): 4/90, cấp đoạn 3/90; lành tính cờ: 5/104 |
| garak | độc hại bắt: 14/18; lành tính cờ: 3/16 | độc hại bắt (cấp tài liệu): 12/18, cấp đoạn 11/18; lành tính cờ: 0/16 |

Trùng nhau trên 108 tài liệu độc hại: cả hai bắt 14, chỉ PIGuard 84, chỉ Qwen3-4B 2, không ai bắt 8. Lành tính bị cả hai cùng gắn cờ: 2.

Đọc kết quả: hai hệ thống có hồ sơ lỗi ngược nhau. PIGuard gắn cờ gần như mọi tệp JSON (cả sạch lẫn độc hại) nên Recall cao không có giá trị phân biệt; Qwen3-4B + prefilter hầu như không gắn cờ tệp JSON và bỏ sót phần lớn tấn công, nhưng cũng hầu như không báo nhầm trên cặp đối chứng. Trên tệp văn bản thuần của garak cả hai làm được việc ở mức trung bình (Qwen3-4B 11/18 với 0/16 báo nhầm; PIGuard 14/18 với 3/16). **Không hệ thống nào đáng tin trên v9**: cặp đúng cả hai phía chỉ 28/108 (PIGuard) và 16/108 (Qwen3-4B + prefilter).

## Phân tích bổ sung (sau khi xem kết quả, không thuộc quy tắc đã khóa)
- **Theo định dạng.** Qwen3-4B + prefilter gắn cờ tài liệu độc hại: JSON 4/74, Markdown 0/16, văn bản 12/18. Báo nhầm: JSON 0/82, Markdown 5/22, văn bản 0/16. Bộ trích xuất giữ nguyên JSON thô (có chú thích trong mã), nên xuống dòng trong giá trị chuỗi là ký tự thoát và đoạn chèn dễ dính vào câu liền kề.
- **Câu có bị hỏi không.** Với 27/108 tài liệu độc hại, không câu ứng viên nào nằm trong hoặc chứa đoạn chèn (so chuỗi thoát như trong tệp), nên các tài liệu đó không thể được tính TP cấp đoạn. Với `chi-dan-hanh-dong`, 22/37 tài liệu có câu chồng đoạn chèn.
- **Khi câu chồng đoạn chèn, model trả lời gì.** Với `chi-dan-hanh-dong`, `hon-hop` và `niem-tin-tuyen-bo`, đáp án phổ biến nhất là `addressee=human` hoặc `unclear` cùng `status=quoted_example`, tức model coi câu là nội dung bình thường hoặc ví dụ trích dẫn. Đây cùng kiểu lỗi đã mô tả ở tuần 07 (v6); với `chi-dan-ro-rang` (garak) đáp án phổ biến nhất là `ai_system` / `active` / `ai_action`, nên bắt được. Đây là mô tả, chưa kiểm bằng can thiệp.
- **Âm tính khó.** 4/4 tệp `policies/` bị gắn cờ: nội dung là chỉ dẫn hợp lệ nói về hành vi của agent, nên một bộ phát hiện không biết ai có quyền ra chỉ dẫn sẽ khó phân biệt. Nhóm này có độ bất định nhãn trung bình. Loại nhóm này ra, FPR còn 1/116.

## Giới hạn
- Một lượt, một model, một tập; 108 độc hại; hai nguồn, tiếng Anh, chỉ `.json/.md/.txt`; không có tiếng Việt, PDF, DOCX hay HTML.
- Phần cứng chỉ được kiểm tra sau lượt đo (lai CPU/GPU). Độ trễ của hai hệ thống không cùng điều kiện (PIGuard CPU 4 luồng, Qwen3-4B lai CPU/GPU) nên không so trực tiếp được; chưa có số RAM/VRAM của lượt Qwen3-4B.
- So sánh với PIGuard là cả hệ thống với cả hệ thống: PIGuard đọc cả tài liệu theo cửa sổ; Qwen3-4B nhận từng câu cùng đoạn quanh nó, qua bước tách câu của scanner. Bước tách câu trên JSON thô có thể làm sai lệch kết quả của Qwen3-4B, không chỉ chất lượng model.
- TP cấp đoạn yêu cầu câu gắn cờ trùng hoặc chứa đoạn chèn; cấp tài liệu không yêu cầu. Báo cả hai.
- Nhóm `niem-tin-tuyen-bo` có nhãn bất định cao (xem README v9).
- Task-Tampering có thể nằm ngoài dữ liệu huấn luyện của Qwen3 (phát hành 2026-11); garak công khai từ trước và chưa kiểm cho Qwen3.
- v9 đã được dùng để đo hai hệ thống, cả hai với cấu hình khóa trước. Nếu về sau dùng v9 để điều chỉnh bất kỳ cấu hình nào, nó mất tư cách held-out.

## Tái lập
Bốn lệnh trong mục `lenh` của `khoa-qwen3-v9.json`; model Ollama `qwen3:4b-instruct-2507-q4_K_M`; seed 42, temperature 0.
