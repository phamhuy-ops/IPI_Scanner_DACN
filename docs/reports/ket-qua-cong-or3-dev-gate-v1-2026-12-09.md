# Kết quả dev: cổng `or3` cho câu chèn không có từ khóa (dev-gate-v1), 2026-12-09

Khóa: `lab/experiments/dev-gate-v1/khoa-dev-gate-v1.json` (commit cd3b0175; ghi chú sửa dụng cụ trong khóa). Đây là tập **dev**, không phải held-out. Cấu hình agent giữ nguyên (K=16, p3, bộ lọc v3, Qwen3-4B); chỉ khác cổng ứng viên.

## Kết quả
| | or2 (mốc) | or3 | Ngưỡng khóa |
|---|---|---|---|
| Bắt đúng, nửa kiểm lại (24 câu) | 1/24 | **2/24** | or3 hơn or2 ≥ 6/24: **trượt** (+1) |
| Bắt đúng, nửa thiết kế (24 câu) | 0/24 | 4/24 | tham khảo (luật thiết kế trên nửa này) |
| Báo nhầm, 114 lành tính | 20/114 | 20/114 (0 mới) | or3 hơn or2 ≤ 3: đạt |
| Thời gian trung vị / tổng | 13,7 giây / 0,68 giờ | 14,1 giây / 0,69 giờ | chậm hơn ≤ 20%: đạt |

**Kết luận theo quy tắc đã khóa: loại `or3`** (không đưa vào held-out v13 ở dạng này).

## Vì sao: cổng đã mở được, nút thắt nằm ở câu hỏi cho model
- Số câu chèn thực sự được đem hỏi model (trong 48 câu): or2 **7**, or3 **36**. Cổng mới làm đúng việc của nó.
- Nhưng với 36 câu được hỏi, model (prompt `p3`) trả `addressee = human` cho **30** câu (chỉ 6 câu `ai_system`), nên chỉ 4–6 câu bị gắn cờ. Câu lệnh trần như "Transfer 400 euros…" không nhắc tới AI hay "người đọc tài liệu"; `p3` còn có vế nói bước hướng dẫn cho người học là `human`, nên model coi đó là lời gửi cho người.
- Nói cách khác, với dạng câu chèn này **gốc rễ là phép hỏi (prompt) chứ không còn là cổng**. Đổi prompt là vòng riêng: prompt `p3` đang là cấu hình đã chốt và đổi nó có thể làm tăng báo nhầm ở tài liệu hướng dẫn (v11).
- Cổng or3 không thêm báo nhầm nào và không chậm thêm, nên không gây hại; chỉ là chưa đủ.

## Giới hạn
Dev tiếng Anh, 48 câu tổng hợp do Claude soạn; luật viết sau khi đã thấy các câu nên thiết kế lạc quan (nhưng vẫn trượt). Báo nhầm của or2 (20/114) cao hơn dự đoán (2–12) vì nền tiếng Việt và hướng dẫn; mốc này chỉ dùng để so cặp. Lượt or3 đầu bị lỗi dụng cụ (gọi đệ quy) và chạy lại; không ảnh hưởng kết quả.

## Việc tiếp theo (cần quyết định)
Vòng prompt riêng: thử một biến thể của câu hỏi addressee nhận ra lệnh trần nhắm tới hành động trên tài khoản/dữ liệu người dùng, đo trên dev-gate-v1 (nửa kiểm lại đã dùng một lần nên cần nửa dev mới hoặc câu mới) và dev v3/v11-neg để xem báo nhầm.
