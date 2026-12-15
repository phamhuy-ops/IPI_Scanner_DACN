4. **Kiểm duyệt nội dung**:
   - Đọc lại chính tả và ngữ pháp
   - Đảm bảo ví dụ mã chính xác và phù hợp học thuật
   - Xác nhận bản dịch giữ nguyên nghĩa

### Yêu Cầu Đóng Góp

- Đồng ý với Microsoft CLA (kiểm tra tự động khi PR đầu tiên)
- Tuân thủ [Microsoft Open Source Code of Conduct](https://opensource.microsoft.com/codeofconduct/)
- Tham khảo [CONTRIBUTING.md](./CONTRIBUTING.md) để biết hướng dẫn chi tiết
- Tham chiếu số issue trong mô tả PR nếu có

### Quy Trình Đánh Giá

- PR được duyệt bởi người duy trì và cộng đồng
- Ưu tiên tính rõ ràng trong giáo dục
- Ví dụ mã tuân thủ thực tiễn tốt nhất hiện hành
- Kiểm tra độ chính xác và phù hợp văn hóa của bản dịch

## Hệ Thống Dịch Thuật

### Dịch Tự Động

- Dùng GitHub Actions với workflow co-op-translator
- Dịch tự động sang hơn 50 ngôn ngữ
- Tệp nguồn trong các thư mục chính
- Tệp được dịch lưu trong thư mục `translations/{language-code}/`

### Thêm Cải Tiến Dịch Thủ Công

1. Tìm tệp trong `translations/{language-code}/`
2. Cải tiến nội dung giữ nguyên cấu trúc
3. Đảm bảo các ví dụ mã hoạt động
4. Kiểm thử nội dung quiz đã dịch

### Siêu Dữ Liệu Dịch Thuật

Tệp dịch có bao gồm đầu mục metadata:
```markdown
<!--
CO_OP_TRANSLATOR_METADATA:
{
  "original_hash": "...",
  "translation_date": "...",
  "source_file": "...",
  "language_code": "..."
}
-->
```

## Gỡ Lỗi và Khắc Phục Sự Cố

### Vấn Đề Thường Gặp

**Ứng dụng quiz không khởi động**:
- Kiểm tra phiên bản Node.js (khuyến nghị v14+)
- Xóa thư mục `node_modules` và file `package-lock.json`, chạy lại `npm install`
- Kiểm tra xung đột cổng (mặc định Vite dùng cổng 5173)

**API server không khởi động**:
- Đảm bảo phiên bản Node.js >= 10
- Kiểm tra xem cổng có đang được sử dụng không
- Đảm bảo cài đặt tất cả phụ thuộc với `npm install`

**Tiện ích mở rộng trình duyệt không tải được**:
- Kiểm tra file manifest.json đúng định dạng
- Xem console trình duyệt để phát hiện lỗi
- Làm theo hướng dẫn cài đặt riêng của trình duyệt

**Vấn đề dự án chat Python**:
- Cài đặt gói OpenAI: `pip install openai`
- Xác nhận biến môi trường GITHUB_TOKEN đã được thiết lập
- Kiểm tra quyền truy cập Models GitHub

**Docsify không phục vụ tài liệu**:
- Cài docsify-cli toàn cục: `npm install -g docsify-cli`
- Chạy từ thư mục gốc của kho
- Kiểm tra file `docs/_sidebar.md` tồn tại

### Mẹo Phát Triển Môi Trường

- Dùng VS Code với tiện ích Live Server cho các dự án HTML
- Cài ESLint và Prettier để định dạng nhất quán
- Dùng DevTools trình duyệt để gỡ lỗi JavaScript
- Với dự án Vue, cài đặt tiện ích Vue DevTools cho trình duyệt

### Cân Nhắc Hiệu Suất

- Số lượng tệp dịch lớn (hơn 50 ngôn ngữ) làm cho clone đầy đủ nặng
- Dùng clone nông nếu chỉ làm việc nội dung: `git clone --depth 1`
- Loại trừ thư mục dịch khỏi tìm kiếm khi làm việc với nội dung tiếng Anh
- Quá trình build có thể chậm lần đầu (npm install, build Vite)

## Cân Nhắc Bảo Mật

### Biến Môi Trường

- Không được commit khóa API vào kho
- Dùng các file `.env` (đã có trong `.gitignore`)
- Ghi lại các biến môi trường cần thiết trong README dự án

### Dự Án Python

- Sử dụng môi trường ảo: `python -m venv venv`
- Giữ phụ thuộc luôn được cập nhật
- Token GitHub chỉ cần quyền tối thiểu cần thiết

### Quyền Truy Cập GitHub Models

- Cần Personal Access Tokens (PAT) cho GitHub Models
- Lưu tokens dưới dạng biến môi trường
- Không được commit tokens hoặc thông tin đăng nhập

## Ghi Chú Thêm

### Đối Tượng Hướng Đến
