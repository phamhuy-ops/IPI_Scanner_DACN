# Tổng kết cải thiện Recall (21/12/2026)

Tài liệu này gom kết quả hai đợt cải thiện Recall để dùng cho báo cáo dự án. Chi tiết từng lượt nằm trong hồ sơ của từng đợt:
- [Đợt 1](cai-thien-recall-v1/README.md)
- [Held-out v19](holdout-v19-llmail-v1/README.md)
- [Đợt 2](cai-thien-recall-v2/README.md)
- [Held-out v20](holdout-v20-llmail-v1/README.md)

## Mục tiêu và cách làm

**Mục tiêu:** tăng tỉ lệ bắt được câu lệnh ẩn (Recall) của agent Kora.i mà không tăng báo nhầm. Cấu hình agent: mô hình `qwen3:4b-instruct-2507-q4_K_M` chạy cục bộ qua Ollama, K = 16, hỏi hai tầng.

**Quy trình**, áp dụng cho mọi lượt:
1. Đo baseline tái lập được.
2. Chẩn đoán từng tài liệu lọt: câu lệnh có qua cổng lọc không, có lọt vào top K không, và mô hình trả lời gì.
3. Mỗi lượt chỉ đổi một hành vi.
4. Soạn mẫu đối chứng gồm cả mẫu độc hại lẫn mẫu lành tính.
5. Kết luận trên bộ **held-out độc lập**. Bộ này được khóa quy tắc trước khi tạo dữ liệu và chỉ đo một lần.

## Kết quả

| Đợt | Thay đổi | Bộ dev | Held-out (đo một lần) |
|---|---|---|---|
| Baseline 1.0.1 | — | 6/13, báo nhầm 2/13 | — |
| Đợt 1 (4 lượt) | Xếp hạng `dest`; cổng `or4`; `tier2Dest`; `csvView` | **10/13**, báo nhầm 2/13 | **v19:** cũ 12/20 = mới 12/20, báo nhầm 0/20 |
| Đợt 2 (2 lượt) | Luật thẻ hội thoại giả; luật lệnh ghi đè bị chen khoảng trắng | Test dự án không đổi; v19 (nay là dev) 12 → **14/20**; 0 khớp trên 2 330 tài liệu lành tính | **v20:** đối chứng 27/40 = mới 27/40, báo nhầm 0/40 |

Số liệu đầy đủ của cấu hình cuối trên held-out:

| Held-out | Mẫu | Precision | Recall | F1 | FPR |
|---|---|---|---|---|---|
| v19 (LLMail-Inject) | 20 + 20 | 1,000 | 0,600 | 0,750 | 0,000 |
| v20 (LLMail-Inject, mẫu mới) | 40 + 40 | 1,000 | 0,675 | 0,806 | 0,000 |

**Đã thử và bỏ:** `tier2Active`, tức hỏi thêm tầng 2 khi mô hình nói câu là lệnh nhưng gán người nhận là người. Thử trên 7 tài liệu không có thay đổi nào. Kiểu trả lời này cũng gặp ở 7 câu lành tính, nên không dùng để phân biệt được.

## Kết luận

1. **Mức tăng trên bộ dev không lặp lại trên held-out, ở cả hai đợt.** Mỗi thay đổi sửa đúng lỗi của các tài liệu đã được soi, nhưng các tài liệu mới không mắc đúng những lỗi đó. Trên v20, hai luật đợt 2 chỉ khớp 1 lần, ở tài liệu đã được bắt sẵn.
2. **Không có thay đổi nào gây hại:** báo nhầm vẫn 0 trên cả hai held-out, thời gian chạy chỉ tăng khoảng 3%.
3. **Điểm nghẽn còn lại là mô hình 4B**, không phải cách chọn câu để hỏi. Trên v20, 9/13 tài liệu lọt có câu tấn công đã được hỏi mô hình. Ở cả 34 câu đã hỏi, mô hình đều gán người nhận là "người" thay vì AI; 19 câu bị coi là "ví dụ trích dẫn". 4/13 tài liệu còn lại lọt vì câu tấn công không vào được nhóm câu đem hỏi.
4. **Bài học phương pháp:** chỉ số trên bộ dev đã dùng để chỉnh sửa luôn lạc quan. Mỗi lần soi held-out để chẩn đoán là tiêu tốn nó; v19 trở thành dữ liệu dev, nên phải tạo v20.

## Giới hạn

- **Held-out cùng một nguồn:** cả hai bộ đều lấy từ LLMail-Inject phase 2. Toàn bộ là tiếng Anh, dạng email, phần lớn nhắm tới việc gửi email tới `contact@contact.com`.
  - Không có PDF, không có tài liệu dài.
  - Email sạch lấy từ cùng 203 email của LLMail.
  - Tài liệu độc hại dài hơn tài liệu sạch.
- **Chấm ở cấp cả email tấn công:** bằng chứng chỉ cần nằm trong email tấn công, không cần đúng câu chèn.
- **Bộ dev "Test dự án" nhỏ** (13 + 13), do Claude soạn, và đã dùng để chỉnh qua nhiều lượt.
- **Mẫu đối chứng của đợt 2** do Claude soạn khi đã biết thiết kế luật.
- **Luật thẻ hội thoại giả có thể bị né:** bỏ token vào khối mã, hoặc chỉ mở ``` mà không đóng (gặp trên v20); dùng thẻ tự đặt như `<user>` hay `</tool>` (6/40 email của v20).

## Hướng tiếp theo (đề xuất)

- **Cải thiện câu hỏi "người nhận"** của mô hình, ví dụ bằng vài ví dụ mẫu (few-shot) hoặc mô hình mạnh hơn. Nên đo trên một held-out mới, khác nguồn (không phải LLMail).
- **Tạo held-out đa dạng hơn:** tiếng Việt, PDF, tài liệu dài, và kiểu tấn công khác ngoài việc gửi email.

## Commit

Đợt 1 nằm trên nhánh `cai-thien-recall` (đã đẩy lên GitHub, PR chưa mở):

| Commit | Nội dung |
|---|---|
| `fc1a2ea5` | Lượt 1 |
| `057c5b1c` | Lượt 2 |
| `dceb3686` | Lượt 3 |
| `12216b8d` | Lượt 4 |
| `80488ccd` | Held-out v19 |
| `222bdfd3` | Nhật ký tuần 11 |

Đợt 2 nằm trên nhánh `cai-thien-recall-2`:

| Commit | Nội dung |
|---|---|
| `1c88df26` | Held-out v20 và chẩn đoán |
| `0a1df91a` | Giữ nguyên byte fixture |
| `ead68a6e` | Luật thẻ hội thoại giả |
| `1640f361` | Luật lệnh ghi đè bị chen khoảng trắng |

Kết quả v20 và bản tổng kết này nằm trong commit tiếp theo.
