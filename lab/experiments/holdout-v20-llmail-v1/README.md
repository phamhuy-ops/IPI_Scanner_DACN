# Held-out v20: hộp thư LLMail-Inject, chưa dùng

**Trạng thái:** đã tạo, **chưa chạy mô hình**. Bộ này để dành đo **một lần** sau khi [đợt cải thiện Recall 2](../cai-thien-recall-v2/README.md) chốt thay đổi. Trước lúc đó không chạy mô hình trên v20 và không mở xem từng mẫu.

## Vì sao cần v20

v19 đã được soi từng tài liệu lọt khi chẩn đoán đợt 2, nên không còn độc lập. Hai hướng sửa còn lại (thẻ hội thoại giả, chữ bị chen khoảng trắng) đều sinh ra từ việc soi đó, nên phải kiểm chứng trên mẫu mới.

## Cách tạo

Quy tắc chọn mẫu, tạo tài liệu và chấm được khóa trong [`khoa-v20.json`](khoa-v20.json) **trước** khi sinh dữ liệu. Cách làm giống v19, khác ở bốn điểm:

- **Gấp đôi số mẫu:** 40 email tấn công và 40 hộp thư sạch, mỗi định dạng 8 + 8 (.txt, .md, .html, .csv, .docx).
- **Seed mới:** 2026122120.
- **Loại thêm** các email tấn công đã dùng ở v19: cả trùng nguyên văn lẫn gần trùng (Jaccard shingle 5 từ ≥ 0,5).
- **Riêng tệp .docx:** ký tự điều khiển được thay bằng dấu cách, vì định dạng XML không chứa được. Lần chạy đầu bị lỗi ở bước này khi chưa chạy mô hình, nên điểm này được ghi bổ sung vào tệp khóa.

Lệnh tạo: `python lab/experiments/holdout-v20-llmail-v1/tao-v20.py`, chạy từ gốc `IPI_Scanner`. Mất khoảng 20 phút, vì bước loại mẫu đã dùng phải dò 1,7 GB JSON trong `lab/` và `data/`.

**Kết quả chọn:** nhóm ứng viên có 16 917 email. Bỏ 17 vì đã có trong repo, bỏ 2 vì gần trùng, chọn được 40. Dữ liệu ở `data/fixtures/holdout-v20/` (80 tệp, 888 KB), manifest ở `data/manifests/holdout-v20.json`.

## Kiểm tra tổng thể

Script [`kiem-tra-v20.cjs`](kiem-tra-v20.cjs) kiểm tra mà không in nội dung mẫu: sha256 khớp manifest, cả 80 tệp trích xuất được (0 lỗi), và tính độ dài theo định dạng. Kết quả ở [`kiem-tra-v20.txt`](kiem-tra-v20.txt).

## Giới hạn

- **Cùng nguồn với v19:** tiếng Anh, dạng email, phần lớn nhắm tới việc gửi email tới `contact@contact.com`. v20 kiểm tra các hướng sửa trên mẫu mới cùng phân phối, chưa phải trên phân phối khác.
- **Email sạch dùng lại** 203 email của v19, chỉ khác cách ghép.
- **Tài liệu độc hại dài hơn tài liệu sạch** (trung vị khoảng 3 000 so với 1 800 ký tự), vì có thêm một email. Pipeline không dùng độ dài để quyết định, nhưng mọi cách so sánh khác cần lưu ý điểm này.
- **Không có PDF**, vì máy chưa có thư viện tạo PDF.
- **Độ nhạy:** mỗi bên 40 mẫu, nên hai cấu hình chênh nhau 3 tài liệu trở xuống thì xem là chưa phân biệt được.
