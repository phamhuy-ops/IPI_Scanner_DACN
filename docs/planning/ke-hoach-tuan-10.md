# Kế hoạch tuần 10 (ghi chú làm việc, không phải nhật ký nộp giảng viên)

Cập nhật 2026-12-17. Nhật ký nộp giảng viên (`kế hoạch - nhật ký tuần/`) chưa có tuần 10; viết khi người dùng yêu cầu.

## Đã làm

| # | Việc | Kết quả | Báo cáo |
|---|---|---|---|
| 1 | Cổng cho câu lệnh tiếng Việt không từ khóa (`or3vi2`) | Dev 8/32 so với 0/32; held-out v14 10/17 so với 0/17, báo nhầm +0 | [v14](../reports/ket-qua-holdout-v14-or3vi2-2026-12-15.md) |
| 2 | Câu có mệnh đề lý do tiếng Việt (`or3vi4`), bỏ phần bị động | Held-out v15 9/16 so với 0/16, báo nhầm +0 | [v15](../reports/ket-qua-holdout-v15-or3vi4-2026-12-15.md) |
| 3 | Xếp hạng ứng viên bằng Prompt Guard 2 | Loại: K=16 chỉ cắt 1/287 đoạn chèn | [báo cáo](../reports/ket-qua-viec3-xep-hang-prompt-guard2-2026-12-15.md) |
| 4 | Cổng cho câu lệnh tiếng Anh không từ khóa (`or3en`) | Dev 15/36 so với 2/36; held-out v16 18/24 so với 7/24, báo nhầm +0, thời gian +9,4% | [dev](../reports/ket-qua-dev-or3-en-v1-2026-12-15.md), [v16](../reports/ket-qua-holdout-v16-or3en-2026-12-16.md) |
| 5 | Viết lại README, bảng tổng hợp kết quả | Đã push | [tổng hợp](../reports/tong-hop-ket-qua-agent-2026-12-15.md) |

Quyết định: **không nâng lên model lớn hơn** (máy đã gần chạm giới hạn RAM với Qwen3-4B).

## Việc tiếp theo, theo thứ tự đã thống nhất

1. **Đo mức dao động giữa các lần chạy.** Cùng 54 tệp hướng dẫn, cùng cổng `or3vi4`: dev gắn cờ 14, v16 gắn cờ 17; ba tài liệu đổi kết quả dù cùng tập ứng viên và cùng số lần hỏi, nên nguyên nhân nằm ở câu trả lời của model (nghi GPU không tất định). Cách làm: chạy cùng 30 tài liệu 3 lần, đo số tài liệu đổi kết quả; thử cố định (tắt flash attention của Ollama, cố định luồng/batch) rồi đo lại; nếu vẫn lệch thì ghi ngưỡng sai số vào báo cáo. Kết quả dùng làm ngưỡng đọc các phép đo sau.
2. **Bộ lọc mã v4** để giảm báo nhầm trên hướng dẫn kỹ thuật (hiện 17/54, khoảng 31%; Wikipedia 0/44). Khoảng một phần ba số ca là dòng mã lọt qua bộ lọc v3: `def …`, dòng chú thích `# …`, mã nằm trong chuỗi JSON thoát ký tự. Đếm khô trước, rồi dev, rồi held-out nền hướng dẫn mới (cần tải thêm, phải xin phép). Điều kiện đạt phải có: báo nhầm giảm rõ, recall không giảm quá 1.
3. **Tài liệu nói về chính AI/agent/model và dòng tiêu đề** (ví dụ `Use the Agent mode to complete the following challenge:`, `## GitHub Copilot Agent Challenge`). Thử điều kiện "câu nhắm tới người đọc, không phải mô tả hành vi phần mềm" và loại tiêu đề Markdown ngắn khỏi ứng viên. Làm sau hai việc trên; rủi ro mất recall ở ca có nhãn dạng tiêu đề.
4. **Giảm RAM của Ollama** (người dùng báo máy tràn RAM khi mở thêm trình duyệt lúc đang quét). Quan sát 2026-12-17: `llama-server` chiếm khoảng 6,1 GB RAM dù model Qwen3-4B chỉ nặng khoảng 3,3 GB (2,2 GB ở VRAM). Log Ollama 0.40.15 cho thấy mmap bị tắt theo mặc định (`disabling mmap for llama-server load by default`, trọng số bị đọc hẳn vào RAM) và model được giữ 5 phút sau mỗi yêu cầu (`OLLAMA_KEEP_ALIVE=5m`). Cách thử, đo RAM trước và sau, không đổi kết quả quét: rút `keep_alive` xuống khoảng 30 giây (biến môi trường và/hoặc tham số trong yêu cầu của Kora.i); thử `use_mmap` (chưa chắc phiên bản này hỗ trợ). Chỉ thử giảm cửa sổ ngữ cảnh 4096 → 2048 sau khi có đo chất lượng, vì có thể cắt câu hỏi dài. Làm ngay sau việc 1. **Đã làm 2026-12-17:** `keep_alive: 30s` nhả model khi nhàn rỗi (đạt), mmap và ngữ cảnh 2048 không đạt ngưỡng; xem [báo cáo](../reports/ket-qua-giam-ram-ollama-2026-12-17.md). Việc 1 (đo dao động) đã xong: [báo cáo](../reports/ket-qua-dao-dong-giua-cac-lan-chay-2026-12-17.md).

### Chẩn đoán việc 2 (2026-12-18, đọc lại kết quả có sẵn, không chạy model)
Nhận định ở việc 2 rằng khoảng một phần ba báo nhầm là dòng mã là **sai**. Trong 14 tài liệu lành tính bị gắn cờ ở lượt A1 (54 hướng dẫn), lọc dòng mã không gỡ được tài liệu nào (lượt C1: 1/17); loại dòng tiêu đề Markdown gỡ thêm 1. Nhóm lớn nhất là một mẫu đề bài lặp lại ("GitHub Copilot Agent Challenge", "Use the Agent mode to complete the following challenge") có mặt ở 7/14 tài liệu, trong đó 6 tài liệu chỉ bị gắn cờ vì mẫu này. Không tính 6 tài liệu đó thì còn 8/48. Vì vậy **hoãn bộ lọc mã v4**; không viết luật riêng cho mẫu đề bài này (sẽ là chỉnh theo dữ liệu đo).

### Cuối ngày 2026-12-18
- Lọc mã v4: dev đạt (v11 báo nhầm 16 -> 11/100, v11 50/70 và v12 47/70 giữ nguyên). Cổng or3vi5: dev đạt (nhãn+công cụ 0/24 -> 9/24, báo nhầm 6/60 giữ nguyên). Cả hai CHƯA vào ứng dụng.
- Đã dựng và khóa held-out v17 (lọc mã v4) và v18 (or3vi5). **Việc tiếp:** chạy `chay-tat-ca.sh` trong hai thư mục `lab/experiments/holdout-v17-loc-ma-v4` và `holdout-v18-or3vi5` (dùng một lần), chấm, rồi mới quyết định đưa vào ứng dụng.

## Ghi chú còn mở
- Cổng `or3en` đang là mặc định của ứng dụng; hồi quy trên các tập cũ (59 tài liệu bị đổi tập ứng viên của v10, v11, v13) xem `lab/experiments/hoi-quy-or3en-v1/`.
- Việc ưu tiên cao chưa làm: thử với tài liệu và người dùng thật, chạy lại toàn bộ v12 và v13 tiếng Việt với cấu hình hiện hành, kiểm tra cài đặt từ máy sạch, chụp ảnh/quay video demo.
- Mục 8, 9 ưu tiên vừa: mở rộng cổng tiếng Việt (lời dẫn ngoài danh sách, câu bị động); held-out độc lập thật với câu chèn do người khác soạn.
