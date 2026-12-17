# Giảm RAM của Ollama khi quét (2026-12-17)

**Vấn đề:** người dùng báo máy tràn RAM khi mở thêm trình duyệt lúc Ollama đang chạy. Quan sát: `llama-server` (tiến trình chạy model của Ollama 0.40.15) chiếm khoảng 6 GB RAM với Qwen3-4B (3,3 GB); log ghi mmap bị tắt theo mặc định và model được giữ 5 phút sau mỗi yêu cầu. Quy tắc nhận thay đổi khóa trước khi đo: `lab/experiments/giam-ram-ollama-v1/KHOA.md` (commit `180899db`). 12 yêu cầu thật của agent, mỗi chế độ trên một máy chủ Ollama riêng (cổng 11436).

| Chế độ | Bộ nhớ riêng đỉnh | Working Set cuối | Trễ trung vị | Câu giống R0 | Sau nhàn rỗi |
|---|---|---|---|---|---|
| R0 mặc định | 4.847 MB | 2.341 MB | 1.446 ms | – | vẫn nằm trong RAM |
| R1 `use_mmap: true` | 3.914 MB (−19%) | 3.781 MB | 1.409 ms (−3%) | 12/12 | vẫn nằm trong RAM |
| R2 `num_ctx: 2048` | 4.563 MB (−6%) | 2.058 MB | 1.189 ms (−18%) | 12/12 | vẫn nằm trong RAM |
| R3 `keep_alive: 20s` | 4.848 MB (0%) | 2.341 MB | 1.352 ms (−7%) | 12/12 | **`llama-server` tự thoát sau 60 giây** |

## Kết luận theo quy tắc đã khóa
- **R3 (rút thời gian giữ model) ĐẠT:** model được nhả hoàn toàn khi nhàn rỗi, câu trả lời giống hệt 12/12, độ trễ không tăng. **Đã đưa vào ứng dụng:** mọi yêu cầu của agent (hỏi đóng, fit/act, chọn công cụ) và khung trò chuyện gửi `keep_alive: 30s` (mặc định Ollama là 5 phút). Trong lúc đang quét, các yêu cầu liên tiếp giữ model sống; sau khi quét xong khoảng 30 giây thì RAM và VRAM được trả lại. Chi phí: nếu người dùng nghỉ quá 30 giây giữa hai lần quét, lần quét kế tiếp mất thêm vài giây để nạp lại model.
- **R1 (mmap) KHÔNG ĐẠT ngưỡng 25%:** bộ nhớ riêng chỉ giảm 19%. Working Set lại tăng vì phần trọng số ánh xạ từ tệp được tính vào đó (hệ điều hành có thể thu hồi phần này khi cần, nhưng phép đo hiện tại không chứng minh được lợi ích đó, nên không nhận).
- **R2 (ngữ cảnh 2048) KHÔNG ĐẠT:** bộ nhớ chỉ giảm 6%; nhanh hơn 18% nhưng chưa đo chất lượng trên câu hỏi dài nên không áp dụng.

## Giới hạn
- 12 yêu cầu từ 4 tài liệu là mẫu nhỏ; chưa đo chất lượng trên cả tập dev với `keep_alive` mới (không có lý do để đổi kết quả vì `keep_alive` không ảnh hưởng tính toán, nhưng chưa chạy lại một tập đầy đủ).
- Đo trên một máy (Windows, GPU 4 GB, RAM 24 GB). `keep_alive` chỉ giải phóng bộ nhớ khi nhàn rỗi, không giảm mức đỉnh lúc đang quét (khoảng 4,8 GB riêng); nếu máy vẫn thiếu RAM trong lúc quét thì phải giảm tải khác (không mở thêm tác vụ nặng, hoặc dùng model nhỏ hơn).
- Các lượt đo kết quả quét (dev, held-out) trước đây dùng `keep_alive` mặc định; vì không đổi tính toán nên số liệu cũ vẫn dùng được.
