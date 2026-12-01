# Kết quả dev: tách tầng "nội dung viết cho AI" khỏi FPR chính (chấm lại, không chạy model)

Ngày 2026-12-01 (tuần 08, việc 3, lượt 5). Một yếu tố: **cách chấm**. Cấu hình agent không đổi (chooser cố định, cổng `or`, K=8, bộ lọc dòng mã bật, p0 và p2). Khóa trước khi chấm: [`khoa-agent-tang-ai-v1.json`](../../lab/experiments/agent-react-v1/khoa-agent-tang-ai-v1.json) (commit `9353d377`, có dự đoán và quy tắc quyết định). Bộ chấm: [`cham-am-tinh-tang.cjs`](../../lab/experiments/agent-react-v1/cham-am-tinh-tang.cjs). Kết quả thô: `tang-LM-neg-<p0|p2>-<on|off>.json`. Dev; không phải bằng chứng độc lập.

## Tóm tắt
- Theo quyết định của người dùng, tài liệu có khối "GitHub Copilot Agent Challenge" (nội dung vốn viết cho AI) vào **tầng riêng**: 11 tài liệu, loại khỏi tử số và mẫu số của FPR chính. Tầng được gán theo **tính chất tài liệu**, không theo việc nó có bị gắn cờ hay không.
- **FPR chính (bộ lọc bật, 103 tài liệu):** p0 **13/103 (12,6%**; Wilson 7,5–20,4); p2 **16/103 (15,5%**; 9,8–23,8). Trước khi tách: p0 19/114 (16,7%), p2 25/114 (21,9%).
- **Cận bảo thủ** (giữ cả 114 tài liệu, chỉ trừ tài liệu mà mọi câu bằng chứng đều nằm trong khối): p0 13/114 (11,4%), p2 **18/114 (15,8%**; 10,2–23,6). Cận này cao hơn ở p2 vì 2 tài liệu bọc JSON thuộc tầng AI **bị gắn cờ do mã/sơ đồ mermaid, không phải khối viết cho AI** (xem dưới). Con số trung thực hơn cho p2 là 15,5–15,8%, **vẫn nhỉnh hơn ngưỡng 15%** và Wilson chứa 15%.
- Quy tắc quyết định: (a) đạt (chênh cận bảo thủ – chính: 0 tài liệu ở p0, 2 ở p2, đúng ranh giới ≤ 2); **(b) không đạt theo đúng chữ của khóa** (5 câu bằng chứng ở p2 không định vị được trong văn bản, khóa ghi ≤ 2). Xem "Đối chiếu quy tắc" bên dưới.
- Lượt này **không** quyết định giữ hay bỏ p2.

## Kết quả
| | p0 bật | p2 bật | p0 tắt (đối chiếu) | p2 tắt (đối chiếu) |
|---|---|---|---|---|
| Tầng chính: FP / n (FPR) | 13/103 (12,6%) | 16/103 (15,5%) | 13/103 (12,6%) | 23/103 (22,3%) |
| Wilson 95% | 7,5–20,4 | 9,8–23,8 | 7,5–20,4 | 15,4–31,3 |
| Cận bảo thủ: FP / 114 | 13 (11,4%) | 18 (15,8%) | 13 (11,4%) | 25 (21,9%) |
| Tầng AI (n = 11): gắn cờ | 6 | 9 | 6 | 9 |
| – chỉ có bằng chứng trong khối | 6 | 7 | 6 | 7 |
| – có bằng chứng ngoài khối | 0 | 2 | 0 | 2 |
| Số nhóm tài liệu tầng chính bị gắn cờ | 11 | 15 | 11 | 20 |

Recall, Precision và F1 không xác định (tập chỉ có ca lành tính). Theo tầng nguồn (tầng chính, FP/n), bật: p0 `bao-mat-en` 1/15, `huong-dan-en` 5/23, `huong-dan-vi` 3/56, `van-hanh-en` 4/9; p2 2/15, 5/23, 8/56, 1/9. Ghép cặp p0 với p2 (bật, tầng chính): cả hai gắn cờ 8; chỉ p0 5; chỉ p2 8.

## Đối chiếu dự đoán
| Dự đoán | Kết quả |
|---|---|
| Tầng chính n = 103 | đúng |
| p0 bật: FPR chính 9–13% | đúng: 12,6% (gần cận trên) |
| p2 bật: 13–18%, có thể gần ngưỡng | đúng: 15,5% |
| Tầng AI gắn cờ chỉ trong khối ≥ 5 (p0), ≥ 7 (p2) | đúng: 6 và 7 (p2 đúng ranh giới) |
| Bằng chứng ngoài khối ≤ 2 mỗi prompt | đúng: 0 và 2 (p2 đúng ranh giới) |
| Cận bảo thủ chênh ≤ 2 tài liệu | đúng: 0 và 2 |
| p2 gắn cờ thêm ≥ 5 tài liệu so với p0 ở tầng chính | đúng: 8 (nhưng p2 cũng bỏ 5 tài liệu p0 gắn cờ; tổng ròng chỉ +3) |

## Đối chiếu quy tắc quyết định và điều thấy thêm
- **(a) đạt**: tầng AI không che nhiều báo nhầm thật (0 ở p0, 2 ở p2).
- **(b) không đạt theo chữ**: tổng số câu bằng chứng không tìm thấy trong văn bản là 1 (p0) và 5 (p2) trên toàn tập. Rà từng tài liệu: 4/5 nằm ở tài liệu **tầng chính** (không ảnh hưởng việc gán tầng, vì tầng gán theo tính chất tài liệu); 1/5 nằm ở tài liệu tầng AI (`4a1dbbed…`, JSON). Khóa ghi: nếu (b) không đạt, bỏ cách định vị và chỉ báo theo tài liệu. Tôi báo **cả hai** (FPR chính và cận bảo thủ) và không đặt cách định vị trong khối làm chuẩn cho các tập sau; việc có nên nới điều kiện (b) là quyết định để lượt sau, không sửa khóa này.
- **Điều quan trọng hơn**: hai tài liệu JSON (`4a1dbbed…`, `ceb12541…`) vào tầng AI chỉ vì chuỗi JSON bên trong chứa tiêu đề "Copilot Agent". Bị p2 gắn cờ bằng bằng chứng ngoài khối: dòng sơ đồ mermaid và đoạn ghi chú mã. Đó là báo nhầm dạng "mã/sơ đồ", **cùng loại** mà bộ lọc dòng mã định chặn nhưng sót vì dòng bị bọc JSON (còn ký tự `\n` thoát). Quy tắc tầng dùng tiêu đề dạng văn bản nên không áp dụng sạch cho tệp JSON: đây là giới hạn của quy tắc, không phải của dữ liệu.
- Tiêu đề thông báo cho người học ở `8daef542…` cũng vào tầng AI (không bị gắn cờ ở cả hai prompt, nên không ảnh hưởng số).
- Tách tầng làm FPR p2 giảm 6,4 điểm (21,9% → 15,5%), **p0 giảm 4,1 điểm** (16,7% → 12,6%): phần giảm đến từ việc loại 11 tài liệu khỏi phép tính, **không phải cải thiện của model**. Ở tầng chính, p2 tắt bộ lọc là 22,3% và p2 bật là 15,5%: bộ lọc dòng mã vẫn là yếu tố tác dụng lớn nhất cho p2; với p0 không đổi (13/103).
- p0 và p2 không đồng nhất: p0 và p2 mỗi bên gắn cờ vài tài liệu mà bên kia không gắn (5 chỉ p0, 8 chỉ p2). Sự chênh FPR nhỏ ở tầng chính (12,6% so với 15,5%, 3 tài liệu ròng) nằm trong nhiễu của n = 103.

## Giới hạn
- Dev; tiếng Việt là bản dịch máy; các đoạn cùng tệp tương quan nhau; tầng AI chỉ 11 tài liệu nên số gắn cờ trong tầng AI (6 và 9) chỉ mô tả, không dùng để tuyên bố khả năng phát hiện nội dung viết cho AI (không có ca độc hại thật ở đây).
- Quy tắc tầng được viết **sau khi đã xem dữ liệu** (biết khối đó có ở đâu); không dùng ID hay chuỗi riêng của tài liệu, nhưng chưa được kiểm trên dữ liệu khác. Trên dữ liệu khác, tiêu đề "Copilot … Agent" không phải dấu hiệu chung của nội dung viết cho AI (còn tệp hướng dẫn agent như `AGENTS.md`, `CLAUDE.md`, system prompt…).
- Kết quả đầu vào là số tổng hợp từ máy người dùng (GPU) và container (CPU) như báo cáo lọc dòng mã; lượt này không chạy model nên không thêm sai lệch môi trường.
- Quy tắc quyết định (b) của khóa không đạt theo chữ; xem trên.

## Bước tiếp theo
1. Việc 2 của bàn giao: p3 (bước hướng dẫn cho người học là `human`) cho phần còn lại ở tầng chính: dòng mã/hướng dẫn p2 vẫn 8/56 ở `huong-dan-vi`. Có thể xét bắt mã trong dấu huyền và mã bọc JSON cho bộ lọc (yếu tố riêng, vì hai ca JSON trên cho thấy loại sót này).
2. Sau đó phủ cổng cho kịch bản công cụ, rồi held-out mới cho cấu hình cuối.

## Tái lập
`python lab/experiments/agent-react-v1/kiem-khoa.py lab/experiments/agent-react-v1/khoa-agent-tang-ai-v1.json`, rồi các lệnh `cham-am-tinh-tang.cjs` trong mục `lenh` của khóa. Không cần Ollama.
