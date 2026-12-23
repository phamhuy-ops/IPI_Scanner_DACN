# Kora.i

**Phát hiện lệnh ẩn trong tài liệu** trước khi bạn đưa tài liệu cho AI. Chạy ngay trên máy của bạn.

**[Tải bản đầy đủ](https://github.com/phamhuy-ops/IPI_Scanner_DACN/releases/download/v1.0.4/Kora.i-Setup.exe)** · **[Tải bản nhẹ](https://github.com/phamhuy-ops/IPI_Scanner_DACN/releases/download/v1.0.4/Kora.i-Setup-lite.exe)** · [Ghi chú phát hành](https://github.com/phamhuy-ops/IPI_Scanner_DACN/releases/tag/v1.0.4)

![Trang kết quả quét của Kora.i](docs/anh-giao-dien/2026-12-19-giao-dien-moi/toi/03-trang-ket-qua.png)

Kẻ tấn công có thể giấu câu lệnh trong tài liệu để AI làm theo, gọi là **Indirect Prompt Injection (IPI)**. Kora.i chỉ ra **câu nào đáng ngờ và nằm ở đâu** để bạn tự kiểm tra.

- **Riêng tư:** tài liệu được xử lý trên máy, không gửi lên mạng.
- **Đọc cả phần ẩn:** chú thích HTML, ký tự vô hình, mã Base64.
- **Tiếng Việt và tiếng Anh**; pdf, docx, doc, txt, md, html, csv, json, xml, log.

## Cài đặt (Windows)

| Bản | Chọn khi | Tệp cài | Sau khi cài |
|---|---|---|---|
| Đầy đủ | Máy có card NVIDIA | khoảng 985 MB | khoảng 1,6 GB |
| Nhẹ (lite) | Không có NVIDIA hoặc ít dung lượng. Chỉ chạy bằng CPU, chậm hơn GPU khoảng 5 lần | khoảng 157 MB | khoảng 0,6 GB |

1. Tải một bản ở trên rồi mở tệp. Nếu Windows báo "Windows protected your PC" (bộ cài chưa ký số), bấm **More info** rồi **Run anyway**.
2. Mở Kora.i và bấm **Tải mô hình** (khoảng 2,5 GB, chỉ lần đầu). Không cần cài Ollama riêng.
3. Kéo tài liệu vào ứng dụng để quét.

Yêu cầu: Windows 10/11 64-bit, RAM từ 8 GB, còn trống khoảng 7 GB (bản nhẹ cần ít hơn).

## Độ chính xác

Trên 5 tập thử: bắt đúng **200/262 lệnh ẩn (76,3%)**, báo nhầm **16/400 tài liệu lành (4,0%)**. Các tập này do Claude soạn phần lớn và đã dùng để chỉnh chương trình, nên khả năng thật với tài liệu mới sẽ thấp hơn. [Chi tiết](docs/reports/tong-hop-ket-qua-agent-2026-12-15.md).

## Chính sách và trách nhiệm

- **Mục đích:** đồ án học tập và nghiên cứu, cung cấp nguyên trạng, **không bảo hành**.
- **Kết quả chỉ để tham khảo:** có thể bỏ sót hoặc báo nhầm. "Chưa phát hiện" **không** có nghĩa tài liệu an toàn. Không dùng làm lớp bảo vệ duy nhất.
- **Trách nhiệm người dùng:** tự kiểm tra trước khi quyết định, chỉ quét tài liệu bạn được phép dùng. Tác giả không chịu trách nhiệm cho thiệt hại phát sinh từ việc dùng ứng dụng.
- **Dữ liệu:** ứng dụng không thu thập hay gửi tài liệu đi. Cần mạng để tải mô hình lần đầu.
- **Giấy phép:** mã nguồn của dự án theo [MIT](LICENSE). Dữ liệu bên thứ ba trong `data/` giữ giấy phép riêng của từng nguồn.
- **Thành phần bên thứ ba:** Ollama (MIT), Qwen3 (Apache 2.0), thư viện NVIDIA CUDA trong bản đầy đủ (theo điều khoản của NVIDIA).
- **Bộ cài:** chưa ký số. Chỉ tải từ [trang phát hành chính thức](https://github.com/phamhuy-ops/IPI_Scanner_DACN/releases).

## Dành cho người phát triển

Cần Node.js 22.19+ và [Ollama](https://ollama.com) đang chạy.

```bash
ollama pull qwen3:4b-instruct-2507-q4_K_M
npm install
npm run dev
```

| Lệnh | Việc làm |
|---|---|
| `npm test` | Chạy kiểm thử |
| `npm run dist` | Đóng gói bộ cài đầy đủ vào `dist/` (chép Ollama đã cài trên máy đóng gói) |
| `npx electron-builder --win nsis --publish never --config scripts/dev/electron-builder-nhe.js` | Đóng gói bản nhẹ vào `dist/nhe/` (chạy sau `npm run dist`) |

Quy tắc làm việc trong repo: [AGENTS.md](AGENTS.md), [CONTRIBUTING.md](CONTRIBUTING.md).
