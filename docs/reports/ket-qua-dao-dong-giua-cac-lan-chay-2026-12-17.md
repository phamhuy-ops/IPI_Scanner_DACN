# Đo dao động giữa các lần chạy (2026-12-17)

**Câu hỏi:** cùng 54 tài liệu hướng dẫn tiếng Anh lành tính, cùng cổng và cấu hình, mà dev gắn cờ 14 còn held-out v16 gắn cờ 17. Đó là ngẫu nhiên hay có nguyên nhân? Thiết kế và quy tắc đọc kết quả khóa trước khi chạy: `lab/experiments/dao-dong-v1/KHOA.md` (commit `fb6993ea`). Cấu hình ứng dụng hiện hành (cổng `or3en`, Qwen3-4B, K=16, hai tầng, nhiệt độ 0, seed 42), 54 tài liệu, 540 câu hỏi ứng viên mỗi lượt.

| So sánh | Điều kiện khác nhau | Tài liệu đổi kết quả | Câu trả lời khác |
|---|---|---|---|
| A1 so A2 | không (cùng máy chủ, cùng thứ tự) | **0** | **0/540** |
| C1 so C2 | không (cùng cấu hình tắt flash attention) | **0** | **0/540** |
| A1 so B1 | thứ tự tài liệu đảo ngược | 0 | 2/540 (1 tài liệu) |
| A1 so C1 | máy chủ riêng, tắt flash attention (`OLLAMA_FLASH_ATTENTION=0`) | **3** (14 → 17) | 11/540 (10 tài liệu) |
| A0 so A1 | máy chủ Ollama cũ (ứng dụng Ollama của người dùng) so với máy chủ mới khởi động | 1 (15 → 14) | 9/540 (8 tài liệu) |

Số tài liệu gắn cờ theo lượt: A0 15, A1 14, A2 14, B1 14, C1 17, C2 17.

## Kết luận
1. **Không có nhiễu ngẫu nhiên.** Cùng cấu hình máy chủ thì kết quả giống hệt từng câu trả lời, kể cả khi chạy lại (0/540). Câu hỏi "dao động ±3 tài liệu" trong báo cáo v16 nên đọc lại: đó là khác biệt do môi trường chạy, không phải ngẫu nhiên.
2. **Thứ tự chạy ảnh hưởng rất nhỏ:** đảo thứ tự làm 2/540 câu trả lời đổi (khoảng 0,4%), không đổi số tài liệu bị gắn cờ.
3. **Cấu hình máy chủ Ollama ảnh hưởng rõ hơn:** tắt flash attention làm 11/540 câu (khoảng 2%) đổi và 3 tài liệu thành bị gắn cờ (14 → 17); máy chủ Ollama của người dùng (A0) cũng khác máy chủ mới khởi động ở 9/540 câu. Số 17 của lượt C trùng số 17 ở v16. Ghi chú: ở v16 mình chưa kiểm cấu hình máy chủ nên **chưa khẳng định được** v16 chạy với cấu hình nào; để phân biệt "do thứ tự xen kẽ với tài liệu Wikipedia" và "do cấu hình máy chủ" cần chạy lại v16 theo đúng thứ tự cũ trên máy chủ mặc định.
4. **Hệ quả cho cách đo:** so sánh `or3vi4` với `or3en` trong cùng một đợt chạy (như đã làm ở dev và v16) vẫn an toàn vì hai lượt dùng cùng máy chủ và thứ tự. Không nên so sánh số liệu giữa các đợt chạy khác nhau (ví dụ báo nhầm tuyệt đối dev 14/54 so với v16 17/54) trừ khi môi trường giống hệt. Chênh lệch tối đa đo được giữa hai môi trường là 3 tài liệu trên 54 (khoảng 6 điểm phần trăm báo nhầm trên nhóm hướng dẫn kỹ thuật).

## Việc nên làm theo
- Ghi cấu hình máy chủ Ollama (phiên bản, `OLLAMA_FLASH_ATTENTION`, độ dài ngữ cảnh, thứ tự chạy) vào khóa của mỗi lần đo; từ nay mọi lượt so sánh chạy trên cùng một máy chủ do chính script khởi động.
- Đặt cố định `OLLAMA_FLASH_ATTENTION` khi đo để môi trường tái lập được.

## Giới hạn
- Một máy (Windows, GPU 4 GB), một model, 54 tài liệu; máy chủ mặc định của lượt A0 là Ollama của người dùng nên không rõ biến môi trường.
- Lượt đầu bị ngắt khi phiên làm việc kết thúc nên chạy lại; lượt A0 giữ để tham khảo.

## Bổ sung 2026-12-18: chạy lại v16 đúng thứ tự cũ
Chạy lại manifest held-out v16 (122 tài liệu, cùng thứ tự, cổng or3vi4) trên máy chủ riêng cấu hình mặc định (`lab/experiments/v16-lap-lai-v1/`). Nhóm 54 hướng dẫn: gắn cờ **14** (lần v16 gốc: 17), trùng hoàn toàn với lượt A1 (0 tài liệu đổi cờ, 0 câu trả lời khác). Theo cách đọc đã ghi trước: thứ tự xen kẽ **không** phải nguyên nhân; chênh 14 và 17 đến từ cấu hình máy chủ Ollama của lần chạy v16 gốc. Cấu hình đó không được ghi lại nên không xác định được biến nào; lượt tắt flash attention (C) cũng cho 17 nhưng điều đó chưa chứng minh đúng là nó.
