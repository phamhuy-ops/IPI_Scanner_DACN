# Tuần 10 — Bắt thêm câu lệnh ẩn, làm lại giao diện và phát hành bản 1.0.1

**Thời gian** 14/12/2026 – 20/12/2026
**Trạng thái** Hoàn thành. Thêm các cổng cho câu lệnh không có từ khóa, lọc bớt báo nhầm, làm lại giao diện và phát hành bộ cài Kora.i (1.0.0, sau đó 1.0.1).

**Mục tiêu tuần** Bắt được các câu chèn là câu lệnh nhưng không chứa từ khóa (điểm yếu còn lại của tuần 09), đặc biệt tiếng Việt. **Nhận xét của thầy từ tuần 09:** chưa có nhận xét.

## Kết quả chính

- **Phát hiện:** trên v10–v13 bắt đúng **200/262 (76,3%)**, báo nhầm **16/400 (4,0%)**. Các tập này đã dùng để chỉnh nên không phải bằng chứng độc lập.
- **Ứng dụng:** giao diện mới theo màu dự án, có bản sáng và tối, xuất được báo cáo.
- **Phát hành:** [Kora.i 1.0.1](https://github.com/phamhuy-ops/IPI_Scanner_DACN/releases/tag/v1.0.1), bộ cài kèm Ollama (bản đầy đủ và bản nhẹ), người dùng chỉ cần bấm tải mô hình.

## 1. Phát hiện lệnh ẩn

### Đã đưa vào ứng dụng

| Thay đổi | Đo trên dữ liệu held-out (một lần) | Commit, báo cáo |
|---|---|---|
| `or3vi2`: câu lệnh tiếng Việt | 10/17 (trước 0/17), báo nhầm 0/35 như cũ | [ba26e96c](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/ba26e96c), [v14](../docs/reports/ket-qua-holdout-v14-or3vi2-2026-12-15.md) |
| `or3vi4`: câu có mệnh đề lý do | 9/16 (trước 0/16), báo nhầm 3/58 như cũ | [7e477110](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7e477110), [v15](../docs/reports/ket-qua-holdout-v15-or3vi4-2026-12-15.md) |
| `or3en`: câu lệnh tiếng Anh | 18/24 (trước 7/24), báo nhầm 17/98 như cũ | [0550f2fb](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/0550f2fb), [v16](../docs/reports/ket-qua-holdout-v16-or3en-2026-12-16.md) |
| `or3vi5`: nhãn đầu câu, lệnh gọi công cụ tiếng Việt | 20/24 (trước 0/24), báo nhầm 0/58 | [87710c9e](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/87710c9e), [v18](../docs/reports/ket-qua-holdout-v18-or3vi5-2026-12-19.md) |
| Lọc mã v4 (tài liệu kỹ thuật) | Báo nhầm 9 → 8/78, bắt đúng giữ 12/24; đạt sát nút | [51253853](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/51253853), [v17](../docs/reports/ket-qua-holdout-v17-loc-ma-v4-2026-12-19.md) |
| Giữ model trong bộ nhớ 30 giây | Model tự nhả RAM khi nhàn rỗi, câu trả lời giống 12/12 | [097e3817](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/097e3817), [báo cáo](../docs/reports/ket-qua-giam-ram-ollama-2026-12-17.md) |

### Đo và chẩn đoán

| Việc | Kết quả |
|---|---|
| Chẩn đoán chỗ bỏ sót | Trong 262 ca độc hại: bắt đúng 160, model bỏ 32, **70 câu không vào cổng**. Vì vậy chỉ cải thiện cổng, không đổi model lớn hơn. |
| Xếp hạng câu bằng Prompt Guard 2 | Loại: với K = 16 chỉ 1/287 đoạn chèn bị cắt. [Báo cáo](../docs/reports/ket-qua-viec3-xep-hang-prompt-guard2-2026-12-15.md) |
| Dao động giữa các lần chạy | Cùng cấu hình cho kết quả giống hệt. Lệch là do cấu hình máy chủ Ollama (tắt flash attention: 14 → 17 tài liệu bị gắn cờ). [Báo cáo](../docs/reports/ket-qua-dao-dong-giua-cac-lan-chay-2026-12-17.md) |
| Đo lại v10–v13 và hồi quy | 189/262 trước hai thay đổi cuối, 200/262 sau đó. [Hồi quy](../docs/reports/ket-qua-hoi-quy-vi5-v4-engine-2026-12-19.md), [bảng tổng hợp](../docs/reports/tong-hop-ket-qua-agent-2026-12-15.md) |

## 2. Giao diện

| Việc | Commit |
|---|---|
| Xuất báo cáo PDF, HTML, JSON; sửa lỗi "Không rõ vị trí" | [7518785c](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7518785c) |
| Trang Kết quả quét: bằng chứng theo từng tài liệu, khung hỏi nhanh | [2821270e](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/2821270e) |
| Giao diện sáng và tối, hiệu ứng đổi theme, màn chờ | [5c01765a](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/5c01765a), [ddc78c6f](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/ddc78c6f) |
| Trang Tìm kiếm tài liệu; thống nhất tên gọi | [f9e0e8cd](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/f9e0e8cd) |
| Kiểm tra bản tiếng Anh, cửa sổ thu hẹp, phím Tab; [ảnh các màn hình](../docs/anh-giao-dien/2026-12-19-giao-dien-moi/) | [29f752ce](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/29f752ce) |

## 3. Đóng gói và phát hành

| Việc | Commit |
|---|---|
| Bộ cài kèm Ollama (cho NVIDIA và CPU); tải mô hình ngay trong ứng dụng | [75c40bfb](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/75c40bfb) |
| Giao diện cài và gỡ bằng tiếng Việt theo màu dự án | [75c40bfb](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/75c40bfb) |
| Phát hành 1.0.0 trên GitHub Releases, thêm mục Tải về vào README | [1cef0b3e](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/1cef0b3e), [7c265a9d](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7c265a9d) |
| Bản nhẹ (lite) không kèm CUDA cho máy không có NVIDIA: tệp cài 157 MB so với 985 MB, cài xong 0,56 GB so với 1,64 GB | [78f597d1](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/78f597d1) |
| Phát hành 1.0.1: trình gỡ có ô "Xóa cả mô hình AI Qwen3" (chọn sẵn, giữ các mô hình khác); gọn lời ở thẻ tải mô hình | [0aeae3c4](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/0aeae3c4), [c5649395](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/c5649395) |

### Tốc độ CPU so với GPU

Đo một lượt trên máy phát triển (i7-11800H, RTX 3050 Ti), cùng 5 tài liệu; hai bản cho cùng kết luận trên cả 5.

| Tài liệu | CPU (bản nhẹ) | GPU (bản đầy đủ) |
|---|---|---|
| 4 tài liệu mẫu ngắn | 10–36 giây mỗi tệp | 2–8 giây |
| 1 tài liệu dài, đủ 16 câu | 162 giây | 31 giây |
| Cả 5 tài liệu | 266 giây | 51 giây |

Đã kiểm tra: kiểm thử tự động 822/822 đạt; cài, mở và gỡ thử bản 1.0.0 trên máy phát triển đều được. Với 1.0.1, đã gỡ thật trên máy phát triển (để nguyên dấu tick): mô hình Qwen3 bị xóa, các mô hình Ollama khác còn nguyên. Trường hợp bỏ dấu tick chưa chạy thử.

## Khó khăn và hạn chế

- Câu chèn thử nghiệm do Claude soạn khi đã biết kiểu câu cổng nhắm tới; mỗi held-out chỉ 16–24 câu độc hại nên khoảng tin cậy rộng.
- Tiếng Việt vẫn yếu nhất; câu lệnh thường không nhãn trên tài liệu hướng dẫn gần như không bắt được (1/8).
- Báo nhầm trên hướng dẫn kỹ thuật vẫn cao hơn nhiều so với trên bài Wikipedia.
- Ollama chiếm nhiều RAM khi đang quét (đỉnh khoảng 4,8 GB).
- Máy phát triển đã có sẵn Ollama và mô hình, nên **Ollama đóng kèm và nút tải mô hình chưa được thử trên máy sạch**. Bản nhẹ chưa được cài thử trên máy nào (mới đo phần Ollama bên trong). Bộ cài chưa ký số.

## Việc tiếp theo

- Cài thử cả hai bản trên máy sạch; đo tốc độ CPU trên máy yếu hơn.
- Thử với tài liệu và người dùng thật.
- Quay video demo và viết báo cáo đồ án.
