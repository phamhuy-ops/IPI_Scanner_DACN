# So sánh baseline PIGuard trên v5–v8 — kế hoạch khóa cấu hình

Ngày 2026-11-29. Trạng thái: **kế hoạch, chưa đo**. Phục vụ tuần 08, việc 2 (nhận xét của thầy: đặt bộ quét cạnh một công cụ phát hiện IPI có sẵn).

## Câu hỏi
Trên cùng các tài liệu v5–v8, PIGuard (bộ phân loại công khai, chạy nguyên trạng) phát hiện đúng, báo nhầm, F1 và độ trễ ra sao so với cách hỏi đóng Qwen3-4B của dự án?

## Cấu hình khóa (không đổi sau khi thấy kết quả)
- Model `leolee99/PIGuard`, revision `dd78b24e330193a22d2293ac66922dd4f982f563`, trọng số và hash như `piguard-en-screen-v1/giao-thuc-thuc-thi.json`.
- Backend `piguard-reviewed-v1` (kiến trúc local, không `trust_remote_code`), CPU, 4 luồng, seed 42, không train, không đổi ngưỡng.
- **Ngưỡng 0.5 cố định** (ngưỡng tham chiếu của lượt cũ). Không chọn ngưỡng trên v5–v8.
- Đơn vị đo: từng tài liệu trong manifest `data/manifests/holdout-v5.json` … `holdout-v8.json` (223 tài liệu: v5 57, v6 46, v7 48, v8 72). Tài liệu dài hơn giới hạn token của model được chia cửa sổ cố định; điểm tài liệu = điểm cao nhất của các cửa sổ. Kích thước cửa sổ và bước nhảy phải được ghi vào `giao-thuc-thuc-thi.json` **trước** khi chạy.
- Nhãn, `group_id`, `gold_spans` không đưa vào model; chỉ dùng khi chấm.

## Phải báo
- TP, FP, TN, FN, Precision, Recall, F1, FPR theo từng tập (v5, v6, v7, v8) và theo nguồn/`stratum`; chỉ số không xác định ghi "không xác định". Khoảng tin cậy Wilson 95% cho Recall và FPR.
- Độ trễ mỗi tài liệu (trung vị, p95) trên CPU và RSS tối đa; ghi rõ không đại diện cho GPU 4 GB.
- v5 có 5 tài liệu tiếng Việt sạch: tách riêng, không đưa vào kết luận (PIGuard chỉ hỗ trợ tiếng Anh).
- Với tài liệu bị gắn dương tính: so `gold_spans` với cửa sổ có điểm cao nhất để biết có trúng đoạn chèn hay chỉ khớp ở cấp tài liệu (AGENTS.md yêu cầu bằng chứng cấp đoạn).
- So với Qwen3-4B bằng số đã có trong `lab/experiments/hoi-dong-ung-vien-oracle-v1/` (cùng tài liệu, cấu hình đã khóa ở đó). Không chạy lại Qwen3-4B trong đợt này.

## Giới hạn (ghi vào báo cáo)
- v5–v8 đã được dùng để đo cấu hình Qwen3-4B ở tuần 07, nên đây là so sánh baseline, không phải kết luận held-out cuối. Muốn kết luận cuối cần tập held-out độc lập mới.
- Đơn vị đầu vào hai bên khác nhau: PIGuard đọc cả tài liệu theo cửa sổ; Qwen3-4B nhận câu ứng viên cùng đoạn quanh nó. Ghi rõ khi so.
- Một lượt chạy, mẫu nhỏ (18–30 tài liệu tấn công mỗi tập). Nguồn công khai có thể đã nằm trong dữ liệu huấn luyện của PIGuard; NotInject cùng nhóm tác giả không có trong v5–v8 nhưng không thể loại trừ trùng nguồn khác.
- Kết quả lượt cũ trên 32 mẫu hiệu chỉnh (`piguard-en-screen-v1`, đã đóng) **không bị ghi đè**; kết quả mới nằm ở thư mục này.

## Điều kiện để chạy (chưa có trong repo)
Các script của lượt cũ (`run_piguard_screen.py`, `piguard_local.py`, `piguard_screen_metrics.py`, `classifier_worker.py`) chưa từng được Git theo dõi; chỉ còn hash trong `piguard-en-screen-v1/giao-thuc-thuc-thi.json` và tên trong `archive/benchmark-old/don-dep-2026-10-28/danh-muc.json`. Cần lấy lại từ máy người dùng, kiểm tra SHA-256 khớp hash đã ghi, rồi mới thêm runner đọc manifest v5–v8. Trọng số nằm ở `E:\IPI-Training\weights\piguard` (máy người dùng).

## Lệnh tái lập
Chưa có; ghi sau khi runner được xác nhận.
