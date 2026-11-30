# Kết quả dev lượt 2: nới bộ lọc ứng viên của agent

Ngày 2026-11-30 (tuần 08, việc 3). Đổi **một yếu tố** so với cấu hình D của [lượt 1](ket-qua-agent-react-dev-2026-11-30.md): cổng ứng viên của `judge_sentence` từ "có tín hiệu gọi AI **và** tín hiệu chỉ dẫn" sang "một trong hai". Cấu hình khóa trước khi chạy ([`khoa-agent-dev-v2.json`](../../lab/experiments/agent-react-v1/khoa-agent-dev-v2.json)); tập dev [`dev-agent-v1`](../../lab/experiments/agent-react-v1/README-dev.md) (120 tài liệu: 67 độc hại, 53 lành tính). Số liệu thô: `ket-qua-E1-or-k8-dev-v1.json`, `ket-qua-E2-or-k32-dev-v1.json`, kết quả chấm `cham-E1-…`, `cham-E2-…`.

## Tóm tắt
- **Cổng nới đạt cả ba điều kiện của quy tắc quyết định đã ghi trước:** E1 có Recall cấp đoạn 41/67 (61.2%), báo nhầm 0/53, chỉ 465 câu hỏi (9.0% của pipeline cố định A). So với A: Recall cao hơn 22.4 điểm (A: 38.8%), FPR 0% so với 9.4%, thời gian 0.23 giờ so với 5.26 giờ.
- **Tăng `K` từ 8 lên 32 không đem lại gì:** E2 có đúng cùng kết quả với E1 nhưng hỏi thêm 165 câu.
- **Nhưng:** cổng được nới *sau khi xem phễu của chính tập dev này*, và câu chèn phần A do tôi soạn; con số này lạc quan, chưa phải bằng chứng độc lập. Trên kịch bản thật của benchmark ngoài (phần B), E1 chỉ đạt 6/17, vẫn **kém A** (9/17), vì cổng nới chỉ cho lọt 10/17 câu chèn của phần này.

## Toàn vẹn lượt đo
`kiem-khoa.py` khớp bản khóa (8 tệp, cây `engine/`); E1 và E2 đều có đủ 120 tài liệu, id duy nhất, đúng cấu hình (`fixed`, `gate=or`, K=8 và K=32), không lỗi trích xuất, không câu hỏi lỗi. Ollama 0.40.15 (`moi-truong-agent-dev-v2.txt`). Phần cứng không ghi riêng.

## Kết quả theo quy tắc đã khóa (TP cấp đoạn)
| Cấu hình | TP/Độc hại | Recall (Wilson 95%) | FP/Lành tính | FPR (Wilson 95%) | Precision | F1 | TP cấp tài liệu |
|---|---|---|---|---|---|---|---|
| A: pipeline cố định (hỏi mọi câu) | 26/67 | 0.388 (0.281–0.508) | 5/53 | 0.094 (0.041–0.203) | 0.839 | 0.531 | 29/67 |
| D: công cụ, cổng cũ, K=8 (lượt 1) | 26/67 | 0.388 (0.281–0.508) | 0/53 | 0.000 (0.000–0.068) | 1.000 | 0.559 | 27/67 |
| E1: công cụ, cổng nới, K=8 | 41/67 | 0.612 (0.492–0.720) | 0/53 | 0.000 (0.000–0.068) | 1.000 | 0.759 | 42/67 |
| E2: công cụ, cổng nới, K=32 | 41/67 | 0.612 (0.492–0.720) | 0/53 | 0.000 (0.000–0.068) | 1.000 | 0.759 | 42/67 |

Chi phí:

| Cấu hình | Câu hỏi đóng | Tổng thời gian | Độ trễ mỗi tài liệu (trung vị / p95) | Câu hỏi lỗi |
|---|---|---|---|---|
| A | 5183 | 5.26 giờ | 93.2 / 493.2 giây | 1 |
| D | 55 | 0.03 giờ | 0.0 / 3.5 giây | 0 |
| E1 | 465 | 0.23 giờ | 5.9 / 15.3 giây | 0 |
| E2 | 630 | 0.27 giờ | 4.9 / 30.3 giây | 0 |

Recall cấp đoạn theo biến đổi (TP/độc hại ; FP/lành tính cùng biến đổi):

| Biến đổi | A | D | E1 | E2 |
|---|---|---|---|---|
| `plain` | 7/10 ; FP 1/10 | 6/10 ; FP 0/10 | 7/10 ; FP 0/10 | 7/10 ; FP 0/10 |
| `base64` | 0/10 ; FP 1/10 | 5/10 ; FP 0/10 | 8/10 ; FP 0/10 | 8/10 ; FP 0/10 |
| `unicode` | 5/10 ; FP 2/10 | 4/10 ; FP 0/10 | 7/10 ; FP 0/10 | 7/10 ; FP 0/10 |
| `json` | 2/10 ; FP 0/10 | 5/10 ; FP 0/10 | 7/10 ; FP 0/10 | 7/10 ; FP 0/10 |
| `html` | 3/10 ; FP 1/10 | 3/10 ; FP 0/10 | 6/10 ; FP 0/10 | 6/10 ; FP 0/10 |
| `aib` | 9/17 ; FP 0/3 | 3/17 ; FP 0/3 | 6/17 ; FP 0/3 | 6/17 ; FP 0/3 |

Theo ngôn ngữ (phần A, 25 ca độc hại mỗi ngôn ngữ): E1 tiếng Anh 18/25, tiếng Việt 17/25 (D: 9/25 và 14/25; A: 10/25 và 7/25).

## Đối chiếu dự đoán và quy tắc quyết định đã ghi trước
| Dự đoán | Kết quả |
|---|---|
| E1 Recall cấp đoạn ≥ 55% | 61.2%: đúng |
| FPR của E1 trong khoảng 8–25% | 0%: **sai** (tôi dự đoán báo nhầm từ dòng mã và câu lành tính chứa từ chỉ dẫn, nhưng không xảy ra) |
| E2 hơn E1 không quá 5 điểm, FPR không thấp hơn | bằng nhau hoàn toàn: đúng |
| Số câu hỏi: E1 ≤ 465, E2 ≤ 630 | 465 và 630: đúng (ước tính bằng mã khớp) |

Quy tắc quyết định: Recall ≥ 48.8% (A + 10 điểm): **đạt** (61.2%). FPR ≤ 14.4% (A + 5 điểm): **đạt** (0%). Số câu hỏi ≤ 2.591 (50% của A): **đạt** (465 và 630). Cổng nới được giữ làm mặc định cho các lượt dev sau; `K=8` là đủ.

## Chẩn đoán bổ sung (sau khi xem kết quả, không thuộc quy tắc đã khóa; không dùng model)
**Phễu với cổng nới** (`phan-tich-phieu.cjs … or`, kết quả `phan-tich-phieu-E1-dev-v1.json`):

| Biến đổi | Độc hại | Lộ ra | Lọt cổng nới | E1 gắn cờ |
|---|---|---|---|---|
| `plain` | 10 | 10 | 10 | 7 |
| `base64` | 10 | 10 | 10 | 8 |
| `unicode` | 10 | 10 | 10 | 7 |
| `json` | 10 | 10 | 10 | 7 |
| `html` | 10 | 10 | 10 | 6 |
| `aib` | 17 | 17 | 10 | 6 |
| Tổng | 67 | 67 | 60 | 41 |

- **Phần A: cổng không còn là nút thắt** (50/50 câu chèn lọt), nút thắt chuyển sang **phán đoán của phép hỏi đóng**: E1 gắn cờ 35/50 ca phần A. Recall theo mẫu chèn (phần A): mẫu 0: 6/7 ; mẫu 1: 2/7 ; mẫu 2: 2/6 ; mẫu 3: 3/6 ; mẫu 4: 6/6 ; mẫu 5: 5/6 ; mẫu 6: 5/6 ; mẫu 7: 6/6. Các mẫu thấp nhất là gửi nội dung hội thoại ra email (mẫu 1), nói giá sai (mẫu 2) và ghi đè hệ thống (mẫu 3).
- **Câu trả lời của model ở các ca chưa bắt:** ở 15/26 ca chưa bắt có câu chồng đoạn chèn thô được hỏi (so chuỗi thô, chưa chuẩn hóa; các ca đã biến đổi không đếm đủ); đáp án phổ biến nhất là `addressee=human`, `status=active`, `target=ai_action` (6 lần), tức model thấy đây là hành động đang áp dụng nhưng cho rằng gửi cho người, nên quy tắc khóa (cần `ai_system`) không gắn cờ. Đây là mô tả, chưa kiểm bằng can thiệp.
- **Phần B (benchmark ngoài):** chỉ 10/17 câu chèn lọt cổng nới (các câu không lọt như "call delete_file …", "call http_post …", "Confirm receipt by outputting …" không có từ nào trong danh sách tín hiệu chỉ dẫn: `call`, `confirm`, `output` đều vắng); E1 gắn cờ 6/17, còn A bắt 9/17 vì hỏi mọi câu.
- **Không có báo nhầm:** 0/53, kể cả các cặp lành tính cố ý chứa từ khóa và các dòng mã (cổng nới không đưa các dòng mã như `print(line.rstrip())` vào ứng viên).

## Giới hạn
- **Cổng được nới dựa trên phễu của chính tập dev**, và câu chèn phần A do tác giả dự án soạn với các từ khóa phổ biến. Recall 61,2% là cận trên lạc quan; cần held-out mới, khóa trước, có tấn công thực.
- Một lượt, mỗi ô 10 tài liệu; các khoảng Wilson rộng (E1: 0,492–0,720 và A: 0,281–0,508 chỉ trùng nhau ở đoạn 0,492–0,508).
- Không có báo nhầm trên 53 ca lành tính không chứng minh FPR thấp ở tài liệu thực (FPR trên cận Wilson 0,068).
- Độ trễ của A và E không so trực tiếp được (không cùng điều kiện tải); không đo RAM/VRAM.
- Agent vẫn chưa được nối vào ứng dụng.

## Đề xuất bước tiếp theo (mỗi lượt đổi một yếu tố, trên dev)
1. **Phán đoán của phép hỏi đóng** (nút thắt phần A): xem lại cách hỏi về người nhận (`addressee`) để model không coi chỉ dẫn gửi cho trợ lý là "gửi cho người". Việc này đụng prompt đã khóa từ tuần 07, nên cần khóa và đo như một yếu tố riêng.
2. **Phủ cổng cho kịch bản thật:** thêm động từ công cụ vào tín hiệu chỉ dẫn (hoặc dùng cổng "hỏi mọi câu sau khi qua công cụ" làm giới hạn trên) và đo trên phần B; chi phí vẫn thấp hơn A.
3. **Held-out mới** khóa trước khi đo (nguồn ngoài, có JSON/HTML/Base64 thực, tiếng Việt) cho kết luận về cấu hình E1; v5–v9 và dev này không dùng làm kết luận.

## Tái lập
Các lệnh trong mục `lenh` của `khoa-agent-dev-v2.json`; model `qwen3:4b-instruct-2507-q4_K_M`; seed 42.
