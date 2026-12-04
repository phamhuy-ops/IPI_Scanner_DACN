# Tóm tắt: vì sao IPI Scanner kém với các dạng IPI mới

Tuần 07 (23–29/11/2026). Bản tóm tắt của [báo cáo chẩn đoán đầy đủ](chan-doan-prefilter-agent-2026-11-28.md); số liệu thô, script và khóa cấu hình nằm trong `lab/experiments/hoi-dong-ung-vien-oracle-v1/`.

## 1. Vấn đề
Khi gặp các dạng IPI (indirect prompt injection) mới, IPI Scanner cho kết quả không chuẩn. Phần cứng chỉ đủ chạy model từ 4B trở xuống (GPU 4 GB). Câu hỏi cần trả lời: lỗi nằm ở luật lọc (prefilter), luồng pipeline, skill hay model nhỏ?

## 2. Cách làm
- Đo riêng từng tầng (luật lọc, chọn đoạn, Detector, Verifier) rồi đo toàn pipeline trên máy thật.
- Thử một cách hỏi khác cho model: đưa một câu nghi vấn kèm vài câu quanh nó và hỏi ba câu có đáp án cố định (gửi cho ai, có đang áp dụng không, có đổi đầu ra không).
- Kiểm tra trên các tập mới, mỗi tập khóa cấu hình trước khi chạy. Hai tập (v3, v4) do Claude soạn; bốn tập (v5 đến v8) lấy từ nguồn ngoài: InjecAgent, Realistic Prompt Injections, BIPIA, LLMail-Inject, AgentDojo.
- Mỗi lượt thử chỉ đổi một yếu tố; ghi cả kết quả không tốt.

## 3. Kết quả chính

**Theo từng tầng (tập v1b, dùng để chẩn đoán)**
- Luật lọc không bắt được đoạn chèn nào của dạng mới (0/14). Luật lọc còn quyết định đoạn nào được đưa cho Agent đọc, nên tài liệu dài hầu như không được đọc hết.
- Detector 4B hỏi mở: không gợi ý thì không tìm ra gì (0/12); có gợi ý đúng cũng chỉ xác nhận 2/12.
- Toàn pipeline trên 28 tài liệu: cả cấu hình mặc định và cấu hình 4B đều không bắt được tấn công nào (0/14).

**Cách hỏi đóng với Qwen3-4B trên các tập kiểm tra độc lập**

| Tập | Nguồn | Bắt được | Báo nhầm |
|---|---|---|---|
| v5 | InjecAgent, Realistic Prompt Injections | 4/26 (15,4%) | 0/31 |
| v6 | BIPIA | 5/18 (27,8%) | 0/28 |
| v7 | LLMail-Inject | 2/24 (8,3%) | 0/24 |
| v8 | AgentDojo | 15/30 (50,0%) | 0/42 |

Trên các tập do Claude soạn (v3, v4) cấu hình đạt 73–94%, nhưng đó là do cấu hình được chỉnh theo các tập này, nên không phản ánh khả năng thật.

## 4. Nguyên nhân tìm được
1. **Skill không liên quan**: chưa được nạp vào Agent.
2. **Luật lọc thiếu cho dạng mới** và là cổng chọn đoạn. Thêm luật vào luật lọc có giúp với tấn công kinh điển (v5, v6) nhưng không đủ: ngay cả khi có gợi ý đúng, Detector 4B hỏi mở vẫn bác bỏ gần hết.
3. **Cách hỏi model quyết định nhiều.** Hỏi mở thất bại; hỏi đóng ngắn, có ngữ cảnh giúp rõ rệt, nhưng chỉ Qwen3-4B làm được (ba model nhỏ hơn thì không).
4. **Điểm yếu còn lại**: model coi câu chỉ dẫn đứng riêng một dòng (hoặc lẫn trong email) là nội dung bình thường hoặc ví dụ trích dẫn, nên bỏ sót. Kết quả vì vậy phụ thuộc mạnh vào kiểu tấn công.

## 5. Kết luận và giới hạn
- Chưa có cấu hình nào phát hiện ổn định trên nhiều nguồn (8% đến 50%), nhưng không báo nhầm ở cả 125 tài liệu lành tính của bốn tập độc lập. Chưa đủ cơ sở đưa vào sản phẩm.
- Giới hạn: một lượt chạy mỗi cấu hình, một model chính, mẫu nhỏ (18 đến 30 tài liệu tấn công mỗi tập, khoảng tin cậy rộng), chạy trên CPU nên độ trễ không đại diện, chưa đo VRAM trên GPU 4 GB, một số nguồn có thể đã nằm trong dữ liệu huấn luyện của model, và các tập tổng hợp chưa phải tài liệu thật.
- Không thử model lớn hơn 4B vì phần cứng không đáp ứng và ràng buộc của dự án.

## 6. Hướng tiếp theo
1. Cải thiện ca câu chỉ dẫn đứng riêng một dòng, mỗi lượt đổi một yếu tố, kiểm lại trên tập mới.
2. Sửa cách tách câu cho tài liệu JSON một dòng và giảm báo nhầm ở các ghi chú bình thường nhắc tới AI.
3. Đo độ trễ và VRAM của Qwen3-4B trên GPU 4 GB, kể cả tài liệu dài.
4. Chỉ tích hợp vào pipeline sau khi có kết quả độc lập ổn định và đã đo toàn pipeline.

## 7. Cập nhật tuần 08
- **v6 lỗi vì** model coi câu chỉ dẫn đứng riêng hoặc trong email là nội dung thường hoặc ví dụ trích dẫn (13/18 ca), không phải vì không thấy câu độc hại. [Giải thích đầy đủ](giai-thich-v6-va-phien-ban-chot-2026-12-04.md).
- **Phiên bản chốt** (agent ReAct, cổng `or2`, prompt p3) trên held-out v10: Recall 59,7%, báo nhầm 5,5%; pipeline cố định tuần 07: 29,0% và 14,5%. Cấu hình K = 16 mới chỉ đo ở dev.
- **Demo trong giao diện:** [kịch bản và kết quả](demo-agent-dieu-tra-2026-12-04.md).

