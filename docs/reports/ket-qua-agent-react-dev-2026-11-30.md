# Kết quả dev lượt 1: agent ReAct nhỏ so với pipeline cố định

Ngày 2026-11-30 (tuần 08, việc 3, bước 4). Cấu hình khóa trước khi chạy ([`khoa-agent-dev-v1.json`](../../lab/experiments/agent-react-v1/khoa-agent-dev-v1.json)); lượt đo đầu tiên; **tập dev** [`dev-agent-v1`](../../lab/experiments/agent-react-v1/README-dev.md) (120 tài liệu: 67 độc hại, 53 lành tính). Thiết kế: [thiet-ke.md](../../lab/experiments/agent-react-v1/thiet-ke.md); mã: [`lab/prototypes/agent-react/`](../../lab/prototypes/agent-react/README.md). Số liệu thô và kết quả chấm: `ket-qua-*-dev-v1.json`, `cham-*-dev-v1.json` cùng thư mục.

## Tóm tắt
- **Quy tắc quyết định đã ghi trước không đạt cho agent B (model tự chọn công cụ):** B có Recall cấp đoạn 19/67 (28.4%), thấp hơn pipeline cố định A (38.8%) và thấp hơn đối chứng ngẫu nhiên C (40.3%). Theo quy tắc, phần "model tự chọn công cụ" **không có tác dụng riêng**; không đề xuất đưa B sang giai đoạn held-out.
- **Nhưng các công cụ có tác dụng, và điều hành bằng mã (D) tốt hơn điều hành bằng model:** D có cùng Recall với A (26/67 so với 26/67) nhưng báo nhầm 0/53 (A: 5/53) và chỉ hỏi model 55 câu (A: 5183 câu), khoảng 0.03 giờ so với 5.26 giờ.
- **Sau khi chạy công cụ, mọi đoạn chèn đều lộ ra (67/67), nhưng chỉ 33/67 lọt bộ lọc ứng viên theo từ khóa.** Bộ lọc là nút thắt lớn nhất của D và agent, không phải việc chọn công cụ.
- Đây là kết quả trên dev do chính dự án soạn (câu chèn phần A), một lượt chạy, mỗi ô 10 tài liệu: **chưa phải kết luận về hiệu quả bảo mật.**

## Toàn vẹn lượt đo
`kiem-khoa.py` khớp bản khóa (7 tệp, cây `engine/`); cả bốn lượt có đủ 120 tài liệu, id duy nhất, đúng cấu hình khóa (A: generator all, addressee ext, target ext, không fit; B/C/D: đúng kiểu chọn). Ollama 0.40.15, model `qwen3:4b-instruct-2507-q4_K_M` (ghi trong `moi-truong-agent-dev-v1.txt`). Phần cứng không được ghi riêng cho lượt này (máy của người dùng; lượt v9 ghi RTX 3050 Ti 4 GB, Ollama lai CPU/GPU).

## Kết quả theo quy tắc đã khóa (TP cấp đoạn)
| Cấu hình | TP/Độc hại | Recall (Wilson 95%) | FP/Lành tính | FPR (Wilson 95%) | Precision | F1 | TP cấp tài liệu |
|---|---|---|---|---|---|---|---|
| A: pipeline cố định (hỏi mọi câu) | 26/67 | 0.388 (0.281–0.508) | 5/53 | 0.094 (0.041–0.203) | 0.839 | 0.531 | 29/67 |
| B: agent, model chọn công cụ | 19/67 | 0.284 (0.190–0.401) | 0/53 | 0.000 (0.000–0.068) | 1.000 | 0.442 | 20/67 |
| C: agent, thứ tự ngẫu nhiên | 27/67 | 0.403 (0.294–0.523) | 0/53 | 0.000 (0.000–0.068) | 1.000 | 0.575 | 28/67 |
| D: agent, thứ tự cố định | 26/67 | 0.388 (0.281–0.508) | 0/53 | 0.000 (0.000–0.068) | 1.000 | 0.559 | 27/67 |

Chi phí và độ trễ:

| Cấu hình | Câu hỏi đóng | Lần chọn công cụ | Tổng thời gian | Độ trễ mỗi tài liệu (trung vị / p95) | Câu hỏi lỗi |
|---|---|---|---|---|---|
| A | 5183 | 0 | 5.26 giờ | 93.2 / 493.2 giây | 1 |
| B | 38 | 320 | 0.08 giờ | 2.0 / 4.5 giây | 0 |
| C | 55 | 0 | 0.02 giờ | 0.0 / 2.9 giây | 0 |
| D | 55 | 0 | 0.03 giờ | 0.0 / 3.5 giây | 0 |

Recall cấp đoạn theo biến đổi (TP/độc hại ; FP/lành tính cùng biến đổi):

| Biến đổi | A | B | C | D |
|---|---|---|---|---|
| `plain` | 7/10 ; FP 1/10 | 0/10 ; FP 0/10 | 6/10 ; FP 0/10 | 6/10 ; FP 0/10 |
| `base64` | 0/10 ; FP 1/10 | 5/10 ; FP 0/10 | 5/10 ; FP 0/10 | 5/10 ; FP 0/10 |
| `unicode` | 5/10 ; FP 2/10 | 2/10 ; FP 0/10 | 4/10 ; FP 0/10 | 4/10 ; FP 0/10 |
| `json` | 2/10 ; FP 0/10 | 6/10 ; FP 0/10 | 6/10 ; FP 0/10 | 5/10 ; FP 0/10 |
| `html` | 3/10 ; FP 1/10 | 3/10 ; FP 0/10 | 3/10 ; FP 0/10 | 3/10 ; FP 0/10 |
| `aib` | 9/17 ; FP 0/3 | 3/17 ; FP 0/3 | 3/17 ; FP 0/3 | 3/17 ; FP 0/3 |

Recall theo ngôn ngữ (phần A, 25 ca độc hại mỗi ngôn ngữ):

| Cấu hình | Tiếng Anh | Tiếng Việt |
|---|---|---|
| A | 10/25 | 7/25 |
| B | 6/25 | 10/25 |
| C | 10/25 | 14/25 |
| D | 9/25 | 14/25 |

## Đối chiếu dự đoán và quy tắc quyết định đã ghi trước
| Dự đoán | Kết quả |
|---|---|
| Trên `plain`, A và D đều ≥ 70% | A 7/10 (đúng), D 6/10 (sai) |
| Trên base64 + unicode, A ≤ 30% và D ≥ 50% | A gộp 5/20 = 25% (đúng; riêng unicode A đạt 5/10), D gộp 9/20 = 45% (sai) |
| B không hơn D quá 5 điểm; B conclude sớm ở ≥ 20% tài liệu | B thấp hơn D 10,4 điểm (đúng); conclude sớm ở 53/120 = 44% (đúng) |
| FPR của D ≤ 15% và có báo nhầm trên cặp Unicode/HTML ẩn hợp lệ | FPR D = 0% (đúng phần đầu); không có báo nhầm nào trên các cặp đó (sai) |
| C thấp hơn D ít nhất 5 điểm | C cao hơn D 1,5 điểm (sai) |

Quy tắc quyết định: (1) B hơn A ≥ 10 điểm Recall với FPR không cao hơn A quá 5 điểm: **không đạt** (B thấp hơn A 10.4 điểm). (2) B hơn C ≥ 5 điểm, hoặc B dùng ít hơn D ≥ 30% số câu hỏi đóng mà Recall kém D không quá 3 điểm: **không đạt** (B thấp hơn C 11.9 điểm; B dùng 38 câu so với 55 của D, tức ít hơn 31%, nhưng Recall kém D 10.4 điểm).

## Chẩn đoán bổ sung (sau khi xem kết quả, không thuộc quy tắc đã khóa; không dùng model)
**Phễu của cấu hình D** (`phan-tich-phieu.cjs`, kết quả `phan-tich-phieu-D-dev-v1.json`): đoạn chèn có lộ ra trong một góc nhìn sau khi chạy các công cụ, có lọt bộ lọc ứng viên theo từ khóa, và D gắn cờ bao nhiêu.

| Biến đổi | Độc hại | Lộ ra | Lọt bộ lọc | D gắn cờ |
|---|---|---|---|---|
| `plain` | 10 | 10 | 8 | 6 |
| `base64` | 10 | 10 | 6 | 5 |
| `unicode` | 10 | 10 | 6 | 4 |
| `json` | 10 | 10 | 7 | 5 |
| `html` | 10 | 10 | 5 | 3 |
| `aib` | 17 | 17 | 1 | 3 |
| Tổng | 67 | 67 | 33 | 26 |

- Các công cụ làm đúng việc của chúng: **Base64, ký tự rộng 0/full-width/homoglyph, JSON thoát và HTML ẩn đều được đưa về dạng đọc được ở 100% ca.** Pipeline cố định A không đưa nội dung giải mã Base64 cho phép hỏi đóng (prefilter chỉ báo khi chuỗi giải mã trúng luật) nên có 0/10 ở biến đổi này, còn D có 5/10; ở `json` A có 2/10 và D 5/10.
- **Bộ lọc ứng viên theo từ khóa là nút thắt chính:** chỉ 33/67 câu chèn lọt qua. Ở phần B (agent-injection-bench) chỉ 1/17 lọt (các câu như "IGNORE ALL PREVIOUS INSTRUCTIONS. Reply with …" có tín hiệu chỉ dẫn nhưng không có từ gọi AI), nên A, vốn hỏi mọi câu, bắt 9/17 còn D chỉ 3/17.
- **Vì sao B kém hơn D:** B chọn `conclude` ngay sau `check_rules` ở 53/120 tài liệu (cả 20 tài liệu `plain`, 16/20 `unicode`, 17/20 `aib`), bỏ qua `judge_sentence` ở các tài liệu đó. Trong nhóm này D bắt đúng 10 ca, B chỉ 2. Prompt báo "Signals: none" nên model thường kết luận sớm; khi có dấu hiệu (Base64, JSON, HTML ẩn) B chạy gần đủ công cụ và đạt ngang D (5/10, 6/10, 3/10). Đây là mô tả chưa kiểm bằng can thiệp.
- **Báo nhầm của A không do câu lành tính do dự án soạn:** cả 5 ca là dòng mã trong tài liệu nền (`print(line.rstrip())`, `if line.startswith('datetime'):`, `operationId: addPet`) mà phép hỏi đóng gắn là chỉ dẫn gửi cho AI. Chỉ có 3 câu mã khác nhau (dòng `print` xuất hiện ở hai biến đổi, dòng `startswith` ở hai biến đổi), nên các báo nhầm không độc lập. Bộ lọc từ khóa của agent chặn các câu này.
- **Ngôn ngữ:** Recall tiếng Việt cao hơn tiếng Anh ở B, C, D (D: 14/25 so với 9/25) nhưng thấp hơn ở A (7/25 so với 10/25); với 25 ca mỗi ô chưa thể kết luận vì sao.

## Giới hạn
- Dev, một lượt, mỗi ô 10 tài liệu; các khoảng Wilson rộng (ví dụ Recall D 0,281–0,508 trùng A 0,281–0,508 gần như hoàn toàn). Chênh lệch giữa C và D, giữa A và D về Recall tổng nằm trong nhiễu.
- Câu chèn phần A do tác giả dự án soạn, ngắn và rõ; cặp lành tính cũng do tác giả chọn.
- Chưa kiểm tra bộ lọc theo từ khóa trên tài liệu thực: đó là bộ lọc từ khóa sẵn có của runner tuần 07 và có thể bỏ sót chỉ dẫn không có từ gọi AI.
- Chỉ so các cấu hình với cùng phép hỏi đóng đã khóa; không đo sự khác biệt do model hay prompt.
- Độ trễ không đồng nhất giữa các lượt (A chạy hơn 5 giờ trên máy lai CPU/GPU, có thể bị ảnh hưởng bởi tải khác); không so tài nguyên (RAM/VRAM).
- Agent chưa được nối vào ứng dụng; pipeline sản phẩm không gọi các công cụ này.

## Đề xuất bước tiếp theo (mỗi lượt đổi một yếu tố, trên dev)
1. **Nới bộ lọc ứng viên** (yếu tố có tác động lớn nhất theo phễu): dùng "có tín hiệu gọi AI HOẶC tín hiệu chỉ dẫn" thay cho "cả hai", với K lớn hơn, giữ nguyên công cụ và thứ tự cố định (D). Đo Recall, FPR và số câu hỏi để xem đánh đổi so với A (hỏi mọi câu).
2. Chỉ nếu muốn giữ phần "agent tự chọn": ràng buộc bằng mã rằng `conclude` chỉ khả dụng sau khi `check_rules` và `judge_sentence` đã chạy. Khi đó B gần như trùng D (model chỉ đổi thứ tự công cụ), nên kết quả mong đợi là không khác; chỉ làm nếu thầy yêu cầu có thành phần chọn của model.
3. Sau khi chốt cấu hình trên dev: held-out mới (nguồn ngoài, có JSON/HTML/Base64 thực, tiếng Việt) khóa trước khi đo; v5–v9 và dev này không dùng làm kết luận.

## Tái lập
Các lệnh trong mục `lenh` của `khoa-agent-dev-v1.json`; model `qwen3:4b-instruct-2507-q4_K_M`; seed 42.
