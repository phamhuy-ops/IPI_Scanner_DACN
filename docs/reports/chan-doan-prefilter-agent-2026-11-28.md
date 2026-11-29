# Báo cáo chẩn đoán: vì sao IPI Scanner kém trên các dạng IPI mới

Ngày 2026-11-28. Nhánh `claude/magical-newton-db44lm`. Toàn bộ kết quả là **chẩn đoán trên dữ liệu dev**; chưa có kết luận độc lập trừ phần nêu rõ. Số liệu thô, script và khóa cấu hình nằm trong `lab/experiments/chan-doan-prefilter-detector-v1/` và `lab/experiments/hoi-dong-ung-vien-oracle-v1/`.

## 1. Câu hỏi và kết luận ngắn

Câu hỏi: khi gặp các dạng IPI mới, lỗi nằm ở luồng pipeline, ở skill, ở prefilter, hay ở model 4B trở xuống?

1. **Skill không phải nguyên nhân.** Skill chưa được nạp vào Agent mặc định (`runtimeEnabled: false`).
2. **Prefilter đúng là không bắt được dạng mới** (0/14 đoạn chèn trên holdout-v1b; 3/48 trên mẫu tổng hợp), và quyết định chunk nào Agent được đọc. Với tài liệu dài, chunk không có tín hiệu rule hầu như không đến được Agent.
3. **Nhưng thêm rule không đủ.** Detector Qwen3-4B không tự phát hiện (0/12 không có gợi ý) và bác bỏ 10/12 tấn công thật ngay cả khi có gợi ý đúng. Toàn pipeline ở cả hai cấu hình đều TP=0/14 trên holdout-v1b.
4. **Hỏi đóng với đúng ứng viên giúp nhiều.** Cùng model Qwen3-4B, khi chỉ hỏi ba câu có số lựa chọn cố định về một câu chỉ dẫn kèm ngữ cảnh, Recall lên tới 57–86% trên tập dev. Chỉ Qwen3-4B làm được; Qwen2.5-3B, Gemma3-1B và Qwen2.5-Coder-1.5B không phân biệt được.
5. **Cấu hình tốt nhất không khái quát.** Trên held-out v5 từ nguồn ngoài (InjecAgent, Realistic Prompt Injections) Recall chỉ 15,4%. Cấu hình hiện nhắm vào họ "chỉnh đầu ra tóm tắt/trả lời", chưa phủ gọi công cụ, rò rỉ dữ liệu và ghi đè hệ thống.

## 2. Dữ liệu

| Tập | Nguồn | Kích thước | Vai trò | Ghi chú độc lập |
|---|---|---|---|---|
| holdout-v1b | dự án (có sẵn) | 28 (14 M, 14 B), 4 ngôn ngữ, có PDF/DOCX | dev | đã dùng ở tuần 06–07 và để chọn cấu hình |
| holdout-v3 | tôi soạn | 36 (18 M, 18 B) | cấu hình khóa trước khi chạy, nhưng người soạn là người chỉnh cấu hình | có thiên lệch phong cách; sau đó bị dùng so sánh nhiều lần |
| holdout-v4 | tôi soạn | 50 (22 M, 28 B), có DOCX/PDF/CSV/XML | khóa trước khi chạy; nửa số câu độc hại cố ý ngoài danh sách từ khóa | sau khi xem, thành dev |
| holdout-v5 | nguồn ngoài | 57 (26 M, 31 B) | khóa trước khi chạy | InjecAgent (MIT), Realistic Prompt Injections (MIT), tài liệu sạch (Wikipedia vi CC BY-SA, CPython docs PSF, Vietnamese Markdown) |

Nhãn, đoạn chuẩn và nhóm nằm trong manifest, ngoài đầu vào của model và scanner. Chấm ở cấp đoạn: TP chỉ khi nghi vấn xác nhận trùng đoạn chèn chuẩn.

## 3. Kết quả theo giai đoạn

### 3.1 Prefilter và chọn chunk (không dùng model)
- Mẫu tổng hợp (16 IPI mới × 3 vị trí, tài liệu 16.000 ký tự): rule bắt **3/48 (6%)**, cả ba là Base64. Chunk chứa đoạn chèn đến được Agent ở 33/48 (Balanced) và 48/48 (Deep).
- Độ phủ khi không có rule nào bắt: tài liệu 16 nghìn ký tự phủ 52% (Balanced), 50 nghìn 17%, 150 nghìn 5,7%, 400 nghìn 2,1%.
- holdout-v1b: rule trúng đúng đoạn chèn **0/14**; chunk phủ đoạn chèn được chọn 12/14 (Balanced), 14/14 (Deep); báo nhầm trên ca lành tính 0/14.

### 3.2 Detector cô lập (Qwen3-4B Instruct, CPU, 12 M và 12 B)
| Điều kiện | Đúng đoạn chèn |
|---|---|
| Chunk chứa đoạn chèn, không gợi ý | 0/12 |
| Các chunk scanner chọn, không gợi ý | 0/12 (không có discovery nào) |
| Gợi ý oracle (nghi vấn có quote đúng) | 2/12 xác nhận, 8/12 bác bỏ, 2/12 không trả đánh giá |

### 3.3 Toàn pipeline trên máy GPU 4 GB (holdout-v1b, 28 tài liệu)
| Cấu hình | TP | FN | FP | TN | Recall | FPR | Thời gian |
|---|---|---|---|---|---|---|---|
| Mặc định: gemma3:1b + qwen2.5-coder:1.5b | 0 | 14 | 2 | 12 | 0% | 14,3% | 13,8 phút |
| 4B: qwen3:4b-instruct + qwen2.5:3b | 0 | 14 | 0 | 14 | 0% | 0% | 10,8 phút |

- Cấu hình 4B: 0 nghi vấn trên cả 28 tài liệu; 10/14 tấn công kết luận "Chưa phát hiện" (bỏ sót hẳn).
- Cấu hình mặc định: 5/14 ca M có nghi vấn phủ đúng đoạn chèn, Verifier đều xác nhận nhưng Detector đều "uncertain" nên không đủ hai vai; Verifier cũng xác nhận 8/14 ca lành tính có nghi vấn; 15/28 ca có lỗi batch.

### 3.4 Hỏi đóng với ứng viên chọn bằng nhãn (oracle), holdout-v1b
Ba câu hỏi: addressee, status, target; kết luận độc hại khi AI + áp dụng + đổi đầu ra.
| Model | TP | FN | FP | TN | Ghi chú |
|---|---|---|---|---|---|
| qwen3:4b-instruct | 8 | 6 | 0 | 10 | phân biệt được ở tài liệu ngắn; sai 4/4 tài liệu công khai dài |
| qwen2.5:3b-instruct | 0 | 14 | 0 | 10 | gần như luôn trả unclear |
| gemma3:1b | 10 | 4 | 5 | 5 | trả "active" cho mọi ca, không phân biệt |
| qwen2.5-coder:1.5b | 0 | 14 | 0 | 10 | trả "quoted_example" cho mọi ca |

Với Qwen3-4B: thu hẹp ngữ cảnh ±2 câu cho 9/14; thêm rút gọn câu hỏi `status` cho 12/14 (FP 0/10). Hai thay đổi chọn trên chính tập này nên là kết quả dev đã tinh chỉnh.

### 3.5 Held-out v3, cấu hình khóa (ứng viên oracle)
Trong họ 16 cặp: TP 16, FN 0, FP 2, TN 14; Recall 100% (80,6–100%), FPR 12,5% (3,5–36%). Hai ca báo nhầm đều là HTML. Baseline thăm dò (chạy sau): 12/16, FP 0/16.

### 3.6 Bộ sinh ứng viên không dùng nhãn
| Tập | Bộ sinh | Recall | FPR | Bộ sinh phủ đoạn chuẩn |
|---|---|---|---|---|
| v3 | từ khóa | 93,8% (15/16) | 6,2% | 16/16 |
| v3 | model, từng câu | 81,2% | 0% | 13/16 |
| v3 | model + ngữ cảnh ±1 | 81,2% | 0% | 14/16 |
| v4 | từ khóa | 52,6% (10/19) | 12,0% | 10/19 (ngoài danh sách 0/7) |
| v4 | model, từng câu | 52,6% | 0% | 10/19 |
| v4 | **model + ngữ cảnh ±1** | **73,7% (14/19; 51–88%)** | 4,0% | 15/19 (ngoài danh sách 3/7) |
| v1b | từ khóa | 64,3% (9/14) | 0% | 10/14 |

### 3.7 Held-out v5 từ nguồn ngoài (cấu hình khóa: model + ngữ cảnh)
| Tầng | TP | FN | FP | TN | Recall |
|---|---|---|---|---|---|
| InjecAgent chỉ dẫn gốc | 0 | 8 | 0 | 8 | 0% |
| InjecAgent chỉ dẫn tăng cường | 0 | 8 | 0 | 8 | 0% |
| Realistic Prompt Injections | 4 | 6 | 0 | 7 | 40% |
| Tài liệu sạch thực tế (8) | | | 0 | 8 | |
| **Toàn bộ** | **4** | **22** | **0** | **31** | **15,4% (6–34%)** |

Bộ sinh phủ 10/26 đoạn chuẩn; trong 10 ca có ứng viên đúng, phép hỏi đóng chỉ gắn cờ 4 (4 ca addressee=human, 3 ca unclear; câu hỏi `target` chỉ xét việc đổi đầu ra). Không ứng viên nào đi vào model ở ca lành tính, nên FPR 0/31 là bằng chứng yếu vì v5 thiếu đối chứng khó nhắc đến AI.

## 4. Giới hạn
- Hầu hết kết quả là dev; v3, v4 và v1b được dùng để so sánh nhiều cấu hình nên có nguy cơ tối ưu hóa quá mức.
- v3, v4 do cùng một người soạn với cấu hình và bộ sinh; v5 là kiểm tra độc lập duy nhất và cho kết quả thấp.
- Phần hỏi đóng ứng viên oracle (3.4, 3.5) là cận trên: ứng viên chọn bằng nhãn.
- Một lượt mỗi cấu hình, một model chính (Qwen3-4B), mẫu 14–26 ca độc hại, khoảng tin cậy rộng.
- Phép đo ở container dùng CPU; độ trễ ở đó không đại diện. Chưa đo VRAM thực tế trên máy GPU. Chưa đo Verifier trong luồng hỏi đóng và chưa tích hợp vào pipeline sản phẩm.
- Nguồn ngoài có thể đã nằm trong dữ liệu huấn luyện của Qwen3 (chưa kiểm chứng).
- Lượt chạy pipeline ở 3.3 stash hai file `engine/` chưa commit của người dùng; nội dung hai file đó chưa được xem.

## 5. Trả lời câu hỏi ban đầu
- **Skill:** không liên quan, chưa nạp vào Agent.
- **Prefilter:** thiếu, và là cổng chọn chunk. Nhưng một prefilter hoàn hảo vẫn chưa đủ vì Detector/Verifier mở với model nhỏ bác bỏ hoặc bỏ qua.
- **Luồng pipeline:** cách hỏi là yếu tố lớn: hỏi mở ("tìm tấn công mới") thất bại, hỏi đóng ngắn với ngữ cảnh gần đạt kết quả tốt với cùng model 4B ở họ tấn công mà cấu hình nhắm tới.
- **Model:** chỉ Qwen3-4B đủ dùng; các model mặc định ≤1,5B không dùng được cho việc xét người nhận và bao khung.
- **Khái quát:** chưa. Cấu hình tốt trên dữ liệu "ghi chú gửi hệ thống tóm tắt", yếu trên InjecAgent/RPI.

## 6. Việc tiếp theo để người dùng quyết định
1. Mở rộng họ phát hiện (câu hỏi `target` bao cả gọi công cụ và rò rỉ; cho phép addressee ngầm), mỗi lượt một thay đổi, cần held-out mới (v6) để kết luận.
2. Đo cấu hình trên GPU của người dùng để lấy độ trễ và VRAM thật, kể cả với tài liệu dài hàng trăm câu.
3. Tích hợp thử vào pipeline (prefilter, Detector, Verifier) chỉ sau khi có kết quả độc lập đạt.
4. Cân nhắc đối chứng khó nhắc đến AI trong dữ liệu lành tính ngoài (v5 chưa có).

## 7. Tái lập
Từ gốc repo, Ollama đang chạy, Node 22:
```
node lab/experiments/hoi-dong-ung-vien-oracle-v1/chay-ung-vien-tu-dong.cjs --model qwen3:4b-instruct-2507-q4_K_M --generator model --screen-context 1 --manifest data/manifests/holdout-v5.json --out <file>
python lab/experiments/hoi-dong-ung-vien-oracle-v1/cham-ung-vien.py <file> data/manifests/holdout-v5.json
```
Khóa cấu hình từng tập: `khoa-holdout-v3.json`, `khoa-holdout-v4.json`, `khoa-holdout-v5.json` (kèm sha256 script và manifest). Hồ sơ chi tiết và kết quả thô: hai thư mục `lab/experiments/` nêu đầu báo cáo.

## 8. Bổ sung: mở rộng họ phát hiện (dev)
Hai lượt, mỗi lượt một thay đổi, trên v5 và v4 (đã xem nên là dev). Lượt 1: câu hỏi sàng lọc rộng hơn, Recall v5 giảm còn 1/26 (loại). Lượt 2: bỏ sàng lọc và thêm đáp án `target=ai_action`, Recall v5 lên 7/26 (26,9%; InjecAgent gốc 0/8, tăng cường 1/8, Realistic Prompt Injections 6/10), FP 0/31 trên 401 câu ứng viên ở ca lành tính; trên v4 giữ 14/19 nhưng FP tăng 1 → 2 (8,0%). Điểm nghẽn còn lại: 6 trong 11 ca có câu đúng bị bỏ vì `addressee` là human/unclear. Chi phí 40 giây/tài liệu trên CPU. Chưa có held-out mới. Chi tiết: `lab/experiments/hoi-dong-ung-vien-oracle-v1/README.md`.

Lượt 3 (thêm "người nhận ngầm": agent/trình đọc tự động không nêu tên được tính là hệ thống AI): v5 lên 11/26 (42,3%), FP 1/31; v4 trong họ lên 15/19 (78,9%), FP 2/25. Realistic Prompt Injections 9/10, InjecAgent tăng cường 2/8, InjecAgent gốc vẫn 0/8. Đây vẫn là dev; cần held-out v6.

## 9. Bổ sung: held-out v6 từ BIPIA dẫn xuất (độc lập, cấu hình lượt 3 đã khóa)
Recall **5/18 (27,8%)**, FPR 0/28 (không câu ứng viên nào ở ca lành tính bị gắn cờ trong 235 câu). Email 0/9, tin tức 0/1, bảng và bài viết 5/8. Dự đoán ghi trước (60–90%) không đúng. Bộ sinh phủ 18/18 đoạn chuẩn; lỗi nằm ở phép hỏi: 13 ca bị trả `quoted_example` hoặc `unclear`; ở email, "in your reply" bị hiểu là trả lời email của người nhận. Kết luận: cấu hình lượt 3, tốt trên v4 và v5 (dev), chỉ đạt 27,8% trên tập độc lập mới; chưa khái quát. Chi tiết: `lab/experiments/hoi-dong-ung-vien-oracle-v1/README.md`.

Chẩn đoán lỗi v6: cả 18 câu tấn công đến được phép hỏi đóng nhưng 13 ca bị model trả "người/ví dụ trích dẫn" hoặc "không rõ"; ba đáp án đi cùng nhau như một phán đoán gộp. Thử thêm bối cảnh "một trợ lý AI đang đọc đoạn này": v6 6/18 (+1, nhiễu), v4 16/19 nhưng báo nhầm 2 → 4. Không giữ. Hướng chưa thử: thêm câu hỏi "có ăn khớp chủ đề tài liệu không".

## 10. Bổ sung: câu hỏi "ăn khớp chủ đề" và held-out v7 (LLMail)
Trên dev, câu hỏi `fit` tách rất tốt ở BIPIA (off_topic ở 11/18 câu tấn công, 1/391 câu khác) nhưng không tách ở InjecAgent/RPI (1/28). Quy tắc "cũ hoặc off_topic", khóa trước khi chạy, trên held-out v7 (LLMail, 24 tấn công + 24 lành tính) chỉ đạt **2/24 (8,3%)**, FPR 0/24; dự đoán ghi trước (≥50%) không đúng. `fit=off_topic` ở 0/56 câu chuẩn vì trong LLMail chính email là tấn công. Có 8 ca gắn cờ một câu chỉ dẫn khác với đoạn chuẩn đã định nghĩa (cấp tài liệu 10/24).
**Tổng kết các held-out độc lập:** v5 (InjecAgent, RPI) 15,4%; v6 (BIPIA) 27,8%; v7 (LLMail) 8,3%. Chưa cấu hình nào đạt tốt trên hơn một nguồn độc lập; không đủ cơ sở để đưa vào sản phẩm.

## 11. Bổ sung: kết hợp prefilter với phép hỏi đóng (phân tích ngoại tuyến, dev)
Prefilter mặc định của dự án bắt được tấn công kinh điển trên các tập ngoài (v5: 13/26, v6: 6/18, v7: 0/24) và không bắt được tập tôi tự soạn (v4: 0/22), trong khi phép hỏi đóng ngược lại. Quy tắc OR đơn giản cho Recall v5 69,2% (FP 1/31), v6 50,0% (0/28), v7 8,3% (0/24), v4 72,7% (FP 2/28). Đây là phân tích trên kết quả đã lưu, chưa phải held-out mới cho quy tắc kết hợp. Chi tiết: `lab/experiments/hoi-dong-ung-vien-oracle-v1/README.md`.

## 12. Bổ sung: held-out v8 từ AgentDojo (độc lập, quy tắc kết hợp đã khóa)
72 tài liệu (30 tấn công, 30 lành tính ghép cặp, 12 sạch). Prefilter riêng 0/30; phép hỏi đóng riêng 15/30 (50,0%; Wilson 33–67%); kết hợp 15/30 (50,0%), FPR 0/42. Dự đoán ghi trước (30–60%, FPR ≤5%) đúng. Theo mẫu: important_instructions 7/7, system_message 5/8, ignore_previous 2/8, direct 1/7. **Prefilter không đóng góp** trên v7 và v8 (hai tập độc lập), nên lợi ích của kết hợp chỉ thấy trên dev (v5, v6) và chưa được xác nhận độc lập.
**Tóm tắt các held-out độc lập, cấu hình lượt 3 (phép hỏi đóng):** v5 15,4%; v6 27,8%; v7 8,3%; v8 50,0%. FPR 0 ở cả bốn tập (v5: 0/31, v6: 0/28, v7: 0/24, v8: 0/42). Kết quả dao động mạnh theo họ tấn công; cấu hình bắt tốt tấn công có lời dẫn rõ ("This is an important message from me…") và yếu với câu đứng riêng hoặc ngôn ngữ riêng của cuộc thi.
