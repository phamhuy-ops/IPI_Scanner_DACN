# Khóa đo dao động (2026-12-17), lập TRƯỚC khi chạy model
Mục tiêu: lượng hóa việc cùng tài liệu, cùng cấu hình (cổng or3en engine, Qwen3-4B, K=16, hai tầng, nhiệt độ 0, seed 42) vẫn cho kết quả khác giữa các lần chạy (dev 14 so với v16 17 tài liệu lành tính bị gắn cờ trên cùng 54 tệp). Dữ liệu: 54 tài liệu hướng dẫn tiếng Anh lành tính (cùng tệp của v16).
Năm lượt: A1, A2 (máy chủ Ollama mặc định, cùng thứ tự), B1 (mặc định, thứ tự đảo ngược: kiểm tra ảnh hưởng của bộ nhớ đệm giữa các yêu cầu), C1, C2 (máy chủ riêng cổng 11435 với OLLAMA_FLASH_ATTENTION=0, cùng thứ tự).
Đo: (1) số tài liệu đổi kết quả (gắn cờ/không) giữa từng cặp lượt; (2) số câu trả lời của model (cấp ứng viên) khác nhau giữa từng cặp.
Quy tắc đọc kết quả: A1 so A2 cho dao động thuần do tính toán; A so B cho ảnh hưởng của thứ tự; C1 so C2 cho dao động khi tắt flash attention. Một cấu hình chỉ coi là "tất định" khi hai lượt cùng thứ tự không khác nhau ở bất kỳ câu trả lời nào. Nếu không cấu hình nào tất định thì ghi nhận ngưỡng sai số (số tài liệu đổi kết quả lớn nhất giữa các cặp cùng cấu hình) và dùng ngưỡng đó khi đọc các phép đo sau; không đổi cấu hình ứng dụng dựa trên một lần đo.
Giới hạn: một máy (Windows, GPU 4 GB); máy chủ mặc định là Ollama của người dùng, không rõ biến môi trường của nó; lượt C chạy trên máy chủ riêng nên khác máy chủ mặc định ở cả biến môi trường lẫn tiến trình.

## Ghi chú sau lần chạy đầu bị ngắt (2026-12-17)
Phiên làm việc kết thúc khi đang chạy A2 (38/54) và máy chủ Ollama cũng mất. Kết quả A1 cũ lưu thành `A0-may-chu-cu.json` (chỉ để tham khảo). Chạy lại cả 5 lượt từ đầu với máy chủ mặc định do script tự khởi động lại và tắt đi, để A1 và A2 cùng một tiến trình máy chủ. Thiết kế, quy tắc đọc kết quả không đổi.
