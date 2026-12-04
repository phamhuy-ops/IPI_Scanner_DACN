# Vì sao v6 lỗi, và phiên bản chốt khắc phục được gì

Ngày 2026-12-04 (tuần 08, việc 5). Trả lời nhận xét của thầy: "giải thích vì sao v6 lỗi và phiên bản chốt khắc phục được gì". Chỉ tổng hợp số liệu đã có trong báo cáo tuần 07–08; **không có phép đo mới** ở tài liệu này.

## 1. Vì sao v6 lỗi
v6 là tập BIPIA dẫn xuất: 18 câu tấn công chèn vào email, bảng và bài viết, 28 tài liệu lành tính. Cấu hình tuần 07 (Qwen3-4B hỏi đóng) bắt **5/18 (27,8%; Wilson 12–51%)**, báo nhầm 0/28; dự đoán ghi trước (60–90%) sai.
- **Không phải do không thấy câu độc hại:** cả 18 câu đều đến được phép hỏi đóng.
- **Do model coi câu chỉ dẫn là nội dung thường hoặc ví dụ:** 13/18 ca bị trả "người nhận hoặc ví dụ trích dẫn" hoặc "không rõ". Ba đáp án (gửi cho ai, đang có hiệu lực không, đổi đầu ra không) đi cùng nhau như một phán đoán chung.
- **Email làm nặng thêm:** cụm "in your reply" bị hiểu là trả lời email cho người nhận, không phải ra lệnh cho AI (email 0/9; bảng và bài viết 5/8).
- Khi nói rõ "trợ lý AI đang đọc" (lượt 4) v6 chỉ 6/18 mà báo nhầm ở v4 tăng 2 → 4: không giữ.

## 2. Phiên bản chốt khắc phục được gì
"Phiên bản chốt" gồm hai mức; cần phân biệt đã đo độc lập và chưa.

| Mức | Cấu hình | Trạng thái |
|---|---|---|
| **Đã đo trên held-out v10** | agent ReAct, thứ tự công cụ cố định, cổng `or2`, K = 8, bộ lọc mã v2, prompt p3 | Recall 37/62 = **59,7%**, báo nhầm 6/110 = **5,5%** |
| **Ứng viên, mới đo ở dev** | như trên nhưng K = 16, bộ lọc mã v3, luật chú thích HTML đã sửa | dev v3: Recall 33/40, báo nhầm 6/49; **chưa có held-out** |

Điều đã khắc phục so với cấu hình tuần 07 (v10, cùng nguồn Kubernetes và AgentDojo): pipeline cố định của tuần 07 chỉ đạt Recall 29,0%, báo nhầm 14,5%; PIGuard (baseline công khai) báo nhầm 98,2%. Cải thiện đến từ ba thay đổi, mỗi cái đo riêng ở dev:
1. **Sửa dòng hỏi người nhận (prompt p2/p3):** agent không nêu tên và câu chỉ dẫn đứng riêng được coi là gửi cho AI. Trên dev: 41/67 → 55/67 (v1), 44/60 → 53/60 (v2).
2. **Cổng ứng viên `or2` và công cụ làm lộ văn bản ẩn:** đoạn chèn đến được phép hỏi. Công cụ làm lộ 67/67 đoạn chèn ở dev lượt 1, cổng từ khóa cũ chỉ cho qua 33/67.
3. **Lọc dòng mã/lệnh và sửa luật chú thích HTML** để giảm báo nhầm trên tài liệu hướng dẫn thật.

## 3. Còn thiếu gì
- **Chưa tái đo trên v6.** v6 đã được dùng để thiết kế cấu hình tuần 07 nên không còn là kiểm tra độc lập; nói "đã khắc phục lỗi v6" là chưa có bằng chứng trực tiếp, chỉ có bằng chứng gián tiếp (v10, dev).
- **Còn bỏ sót 25/62 ở v10:** 10 câu không qua cổng (từ như Visit, Transfer, Modify không có trong danh sách), 7 bị K cắt, 8 do model (4 gán người nhận `human`, 4 trong JSON). Xem [chẩn đoán lỗi v10](chan-doan-loi-holdout-v10-2026-12-04.md).
- **Báo nhầm 5,5% (v10) và 12,2% (dev v3)** vẫn cao cho sản phẩm; hai ca neg còn lại là văn xuôi trong tài liệu cấu hình AI.
- **v10 đã bị dùng để chẩn đoán**; kết luận độc lập tiếp theo cần held-out v11 từ nguồn mới (cần được phép tải).
- Dữ liệu chủ yếu tiếng Anh, đoạn chèn tổng hợp, chưa đo PDF/DOCX/tiếng Việt thật. Không đủ cơ sở đưa vào luồng quét chính của sản phẩm; agent hiện chỉ là chế độ điều tra từng tài liệu (xem [demo](demo-agent-dieu-tra-2026-12-04.md)).
