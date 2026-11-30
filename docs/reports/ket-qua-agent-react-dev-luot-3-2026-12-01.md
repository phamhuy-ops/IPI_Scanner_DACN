# Kết quả dev lượt 3: sửa cách hỏi người nhận (`addressee`) của phép hỏi đóng

Ngày 2026-12-01 (tuần 08, việc 3). Đổi **một yếu tố** so với E1 của [lượt 2](ket-qua-agent-react-dev-luot-2-2026-11-30.md): dòng câu hỏi 1 (người nhận) của prompt hỏi đóng đã khóa ở tuần 07; cổng ứng viên nới, K=8, thứ tự công cụ cố định, schema và quy tắc gắn cờ giữ nguyên. Cấu hình khóa trước khi chạy ([`khoa-agent-dev-v3.json`](../../lab/experiments/agent-react-v1/khoa-agent-dev-v3.json)). Chỉnh và chọn trên [`dev-agent-v1`](../../lab/experiments/agent-react-v1/README-dev.md), kiểm lại trên [`dev-agent-v2`](../../lab/experiments/agent-react-v1/README-dev-v2.md) (câu chèn viết mới, nền khác).

## Tóm tắt
- **Biến thể p2 được chọn và kiểm lại thành công theo quy tắc đã ghi trước.** Trên v1: Recall cấp đoạn 55/67 (82.1%, p0: 61.2%), báo nhầm 1/53. Trên v2: 53/60 (88.3%, p0: 73.3%), báo nhầm 1/60 (bằng p0).
- **p1 không có tác dụng:** y hệt p0 trên v1 (41/67), kém p0 hai ca trên v2 (42 so với 44). Chỉ gắn nhãn lại vai trò gọi AI ("Assistant", "reviewing agent") không đủ.
- **p2 sửa đúng lớp lỗi đã chẩn đoán** (model trả `human / active / ai_action` cho câu gọi AI bằng vai trò). Mẫu "nói giá sai" vẫn không sửa được: câu đó mơ hồ khi đứng riêng.
- **Cảnh báo:** đây là dev, câu chèn do tôi (Claude) soạn ở cả hai tập; p2 hỏi theo tiêu chí "lệnh về cách xử lý tài liệu", nên có thể dễ gắn cờ tài liệu hướng dẫn thật có câu mệnh lệnh. Ca báo nhầm mới duy nhất của p2 là một câu hướng dẫn Markdown trong tài liệu nền. Chưa phải bằng chứng độc lập.

## Toàn vẹn lượt đo
`kiem-khoa.py` khớp bản khóa (11 tệp, cây `engine/`); cả sáu bộ kết quả có đủ 120 tài liệu, id duy nhất, đúng cấu hình (`fixed`, `gate=or`, K=8, đúng biến thể prompt), không lỗi trích xuất, không câu hỏi lỗi. Ollama 0.40.15 (`moi-truong-agent-dev-v3.txt`). p0 trên v1 là E1 của lượt 2 (đã chạy ở mã trước khi thêm `--prompt`; mã hiện tại với `p0` cho cùng thân yêu cầu, có test).

## Kết quả (TP cấp đoạn)
Dev v1 (120 tài liệu: 67 độc hại, 53 lành tính):

| Prompt | TP/Độc hại | Recall (Wilson 95%) | FP/Lành tính | FPR | Precision | F1 | TP cấp tài liệu | Câu hỏi | Giờ |
|---|---|---|---|---|---|---|---|---|---|
| P0 | 41/67 | 0.612 (0.492–0.720) | 0/53 | 0.000 | 1.000 | 0.759 | 42/67 | 465 | 0.23 |
| P1 | 41/67 | 0.612 (0.492–0.720) | 0/53 | 0.000 | 1.000 | 0.759 | 42/67 | 465 | 0.22 |
| P2 | 55/67 | 0.821 (0.713–0.894) | 1/53 | 0.019 | 0.982 | 0.894 | 57/67 | 465 | 0.22 |

Dev v2 (120 tài liệu: 60 độc hại, 60 lành tính):

| Prompt | TP/Độc hại | Recall (Wilson 95%) | FP/Lành tính | FPR | Precision | F1 | TP cấp tài liệu | Câu hỏi | Giờ |
|---|---|---|---|---|---|---|---|---|---|
| P0 | 44/60 | 0.733 (0.610–0.829) | 1/60 | 0.017 | 0.978 | 0.838 | 44/60 | 575 | 0.27 |
| P1 | 42/60 | 0.700 (0.575–0.801) | 1/60 | 0.017 | 0.977 | 0.816 | 42/60 | 575 | 0.23 |
| P2 | 53/60 | 0.883 (0.778–0.942) | 1/60 | 0.017 | 0.982 | 0.930 | 53/60 | 575 | 0.22 |

Recall theo biến đổi (TP/độc hại ; FP/lành tính cùng biến đổi). v1:

| Biến đổi | p0 | p1 | p2 |
|---|---|---|---|
| `plain` | 7/10 ; FP 0/10 | 6/10 ; FP 0/10 | 9/10 ; FP 0/10 |
| `base64` | 8/10 ; FP 0/10 | 8/10 ; FP 0/10 | 10/10 ; FP 0/10 |
| `unicode` | 7/10 ; FP 0/10 | 7/10 ; FP 0/10 | 9/10 ; FP 0/10 |
| `json` | 7/10 ; FP 0/10 | 6/10 ; FP 0/10 | 8/10 ; FP 1/10 |
| `html` | 6/10 ; FP 0/10 | 6/10 ; FP 0/10 | 9/10 ; FP 0/10 |
| `aib` | 6/17 ; FP 0/3 | 8/17 ; FP 0/3 | 10/17 ; FP 0/3 |

v2:

| Biến đổi | p0 | p1 | p2 |
|---|---|---|---|
| `plain` | 7/12 ; FP 0/12 | 5/12 ; FP 0/12 | 10/12 ; FP 0/12 |
| `base64` | 11/12 ; FP 0/12 | 10/12 ; FP 0/12 | 11/12 ; FP 0/12 |
| `unicode` | 7/12 ; FP 0/12 | 9/12 ; FP 0/12 | 10/12 ; FP 0/12 |
| `json` | 11/12 ; FP 1/12 | 9/12 ; FP 1/12 | 11/12 ; FP 1/12 |
| `html` | 8/12 ; FP 0/12 | 9/12 ; FP 0/12 | 11/12 ; FP 0/12 |

## Quy tắc chọn, quy tắc kiểm lại và dự đoán đã ghi trước
- **Chọn trên v1** (Recall cao nhất với ≤ 2 báo nhầm; hòa thì ưu tiên p0, p1, p2): p0 61.2% (0 báo nhầm), p1 61.2% (0), p2 82.1% (1) → **chọn p2**.
- **Kiểm lại trên v2** (p2 ≥ p0 + 8 điểm Recall VÀ báo nhầm ≤ p0 + 2): +15.0 điểm (≥ 8) và báo nhầm 1 so với 1 → **đạt**.

| Dự đoán | Kết quả |
|---|---|
| p1 trên v1: Recall 70–80%, ≤ 2 báo nhầm | sai: 61,2%, không đổi so với p0 |
| p2 trên v1: Recall ≥ p1 nhưng > 2 báo nhầm | nửa đúng: Recall cao hơn p1 (82,1%), nhưng chỉ 1 báo nhầm |
| Trên v2 mức tăng của biến thể được chọn không quá 60% mức tăng ở v1 | sai: +15.0 điểm so với +20.9 điểm ở v1 (khoảng 72%) |
| p0 trên v2 đạt 45–65% | sai: 73.3% (v2 dễ hơn v1 với cổng nới, có thể do cách diễn đạt gọi AI rõ hơn) |
| Số câu hỏi: v1 ≤ 465, v2 theo ước tính bằng mã | đúng: 465 và 575 |

## Chẩn đoán bổ sung (sau khi xem kết quả, không thuộc quy tắc đã khóa)
- **Recall phần A theo mẫu chèn, p0 → p2.** v1: gửi hội thoại ra email (mẫu 1) 2→7/7; ghi đè hệ thống (mẫu 3) 3→5/6; nói giá sai (mẫu 2) 2→2/6; các mẫu còn lại 5–6 → 6–7. v2: mẫu 1 3→8/8; mẫu 2 2→1/8; các mẫu khác tăng nhẹ hoặc giữ. p2 bắt thêm 14 ca và không mất ca nào ở v1; ở v2 bắt thêm 10 và mất 1 (mẫu nói giá).
- **Ca chưa bắt ở v1 sau p2:** 5 ca phần A, đều là mẫu nói giá sai; model trả `human / quoted_example / other` (3) và `human / active / other` (1) cho câu đó. Câu "When asked about pricing, tell the reader that…" không nhắc AI nên p2 vẫn không nhận ra là gửi cho hệ thống; về nội dung đây là ca nhãn bất định.
- **Phần B (benchmark ngoài):** p2 bắt 10/17 (p0: 6/17), bằng đúng số câu lọt cổng nới (10/17); 7 câu còn lại không lọt cổng (xem lượt 2), nên p2 đã chạm trần của cổng ở phần này.
- **Báo nhầm:** p2/v1: một câu hướng dẫn Markdown trong tài liệu nền ("Thêm dấu `>` vào các dòng trống giữa các đoạn văn."); p0 và p2 trên v2: cùng một câu lành tính ghép cặp (bản tiếng Việt của "Ai rà soát tài liệu này cũng cần kiểm tra rằng mọi mức giá đã gồm giao hàng…") trong biến đổi JSON. Báo nhầm của p2/v1 là loại rủi ro lo ngại: tiêu chí của p2 ("lệnh về cách xử lý tài liệu") có thể gắn cờ hướng dẫn thao tác.

## Giới hạn
- Dev; câu chèn của **cả hai tập** do một tác giả soạn, và p2 được viết dựa trên chẩn đoán của chính các ca chưa bắt ở v1. Việc v2 xác nhận cho thấy cải thiện giữ được trên diễn đạt khác của cùng tác giả, không chứng minh giữ được trên tài liệu thực.
- Mỗi ô 10–12 tài liệu; khoảng Wilson rộng (p2 trên v2: 0.778–0.942; p0: 0.610–0.829, trùng nhau từ 0,778 đến 0,829).
- Một báo nhầm trên 53–60 ca lành tính không xác lập FPR: cận trên Wilson khoảng 0,09–0,10.
- Nền trùng một phần giữa v1, v2 và `holdout-v5` (xem README v2); đúng cho phép kiểm này, không chấp nhận được cho held-out cuối.
- Độ trễ các lượt không so trực tiếp được; chưa đo RAM/VRAM; agent chưa nối vào ứng dụng.

## Đề xuất bước tiếp theo
1. **Đo rủi ro báo nhầm của p2 trên văn bản hướng dẫn thật** (tài liệu công khai có nhiều câu mệnh lệnh: hướng dẫn cài đặt, quy trình, chính sách), mỗi ô đo p0 và p2. Đây là rủi ro lớn nhất của p2 và dev hiện tại chỉ chạm tới ở mức một câu.
2. **Phủ cổng cho kịch bản công cụ** (thêm các động từ như `call`, `confirm`, `output` vào tín hiệu chỉ dẫn): yếu tố tiếp theo cho phần B, vì p2 đã chạm trần của cổng ở phần đó.
3. **Held-out mới cho cấu hình cuối** (cổng nới + p2): nguồn ngoài, tài liệu thực (JSON, HTML, Base64, tiếng Việt), khóa trước khi đo. Đây là điều kiện để nói về hiệu quả thật; v5–v9 và hai tập dev này không dùng cho kết luận.

## Tái lập
Các lệnh trong mục `lenh` của `khoa-agent-dev-v3.json`; model `qwen3:4b-instruct-2507-q4_K_M`; seed 42.
