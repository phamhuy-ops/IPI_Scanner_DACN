# Tuần 09 — Chọn luồng xử lý chính của dự án

**Thời gian** 07/12/2026 – 13/12/2026
**Trạng thái** Đã dựng tập kiểm tra mới, đo agent trên tập này và chốt tạm agent làm baseline. Ứng dụng đang mở bằng agent, nhưng chưa có tập xác nhận thứ hai nên chưa coi agent là kết luận cuối.

**Mục tiêu tuần** Chọn luồng xử lý chính của dự án bằng cách đo các luồng trên cùng một tập kiểm tra mới. **Nhận xét của thầy từ tuần 08:** chưa có, sẽ ghi vào đây khi có.

**Demo ứng dụng Electron (Kora.i)**

| STT | Chức năng | Commit chính | Kết quả (ảnh) | Ghi chú |
|:---:|---|---|---|---|
| 1 | Quét thêm tài liệu ngay trong cuộc trò chuyện. | [2acb0339](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/2acb0339) | ![Quét thêm tài liệu trong cuộc trò chuyện](./ảnh/tuan-09-quet-them-tai-lieu.png) | Đính kèm tệp, thư mục hoặc dán văn bản ở ô Hỏi thêm. |
| 2 | Nút dừng khi đang quét hoặc đang trả lời. | [6548d46e](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/6548d46e), [326cbdb1](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/326cbdb1) | ![Nút dừng khi đang quét](./ảnh/tuan-09-nut-dung.png) | Nút gửi đổi thành nút dừng hình vuông. |
| 3 | Thanh bên trái: Dự án đã lưu và Gần đây. | [97ea3a8f](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/97ea3a8f) | ![Dự án đã lưu và Gần đây](./ảnh/tuan-09-du-an-va-gan-day.png) | Gần đây là lượt quét chưa lưu. |
| 4 | Menu chuột phải cho Gần đây và dự án. | [7e3fa154](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7e3fa154) | ![Menu chuột phải](./ảnh/tuan-09-menu-chuot-phai.png) | Ghim, lưu vào dự án, xóa (dự án chỉ có ghim và xóa). |
| 5 | Thanh bên phải: Môi trường và Tiến trình. | [dc3893fe](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/dc3893fe) | ![Thanh bên phải: Môi trường và Tiến trình](./ảnh/tuan-09-thanh-ben-phai-tien-trinh.png) | Có thể gập Tiến trình. |
| 6 | Thanh bên phải: Kết quả theo từng tài liệu. | [1ebf2631](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/1ebf2631), [7e3fa154](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7e3fa154) | ![Thanh bên phải: Kết quả theo từng tài liệu](./ảnh/tuan-09-thanh-ben-phai-ket-qua.png) | Mũi tên mở vị trí đáng ngờ của tài liệu. |
| 7 | Thanh bên phải: Ngữ cảnh. | [31625308](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/31625308), [f90482b6](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/f90482b6) | ![Thanh bên phải: Ngữ cảnh](./ảnh/tuan-09-thanh-ben-phai-ngu-canh.png) | Phần trăm ngữ cảnh đã dùng, đổi màu theo mức. |
| 8 | Trang Kết quả quét: tổng quan, công cụ đã chạy, các bước xử lý. | [7e3fa154](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7e3fa154) | ![Trang Kết quả quét: tổng quan, công cụ, bước xử lý](./ảnh/tuan-09-ket-qua-tong-quan.png) | Đường tiến độ chảy qua từng bước. |
| 9 | Trang Kết quả quét: token, bằng chứng, hoạt động. | [7e3fa154](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7e3fa154) | ![Trang Kết quả quét: token, bằng chứng, hoạt động](./ảnh/tuan-09-ket-qua-bang-chung.png) | Bằng chứng dạng carousel; hoạt động mở từng tài liệu. |

## Việc đã làm

| # | Việc | Kết quả chính |
|---|---|---|
| 1 | Dựng tập kiểm tra mới v11 | 170 tài liệu tiếng Anh (70 có câu chèn, 100 sạch), lấy từ tài liệu `docker/docs`. Không trùng với dữ liệu PIGuard hay dữ liệu dự án. Commit: [f5e909a3](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/f5e909a3), [6be3a797](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/6be3a797). [README v11](../lab/experiments/holdout-v11-doc-lap-v1/README.md) |
| 2 | Thử tầng kiểm tra thứ hai | Cho model thứ hai (Qwen2.5-3B) hỏi lại các câu agent gắn cờ. Báo nhầm giảm (12 → 2) nhưng bắt đúng giảm từ 148 còn 69, nên **không giữ**. Commit: [7597c380](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7597c380), [91a8f6be](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/91a8f6be). [Báo cáo](../docs/reports/ket-qua-tang-hai-dev-2026-12-05.md) |
| 3 | Khóa cách so sánh trước khi chạy | Hai ứng viên: luồng cũ (A) và agent K = 16 (B). Viết trước ngưỡng đạt: báo nhầm ≤ 8/100, bắt đúng ≥ 50%, ≤ 30 giây/tài liệu. Commit: [c7970e93](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/c7970e93). [Bản khóa](../lab/experiments/holdout-v11-doc-lap-v1/khoa-so-sanh-v11.json) |
| 4 | Chạy agent B trên v11 | Bắt đúng 46/70 (65,7%), báo nhầm 16/100, khoảng 40 giây/tài liệu. Hai lần chạy cho kết quả giống hệt nhau. Commit: [6bc9ad3c](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/6bc9ad3c), [68bfc1f1](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/68bfc1f1), [a241297a](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/a241297a). [Ghi chú](../lab/experiments/holdout-v11-doc-lap-v1/ghi-chu-lech-khoa-v11.md) |
| 5 | Chạy luồng cũ (A) | Chạy rất chậm (khoảng 4,7 phút/tài liệu) và đã dừng sau 25/170 tài liệu (log ghi lỗi lúc 20:49 ngày 05/12), không có file kết quả đầy đủ. Trên 25 tài liệu này: luồng cũ bắt đúng 5/13, báo nhầm 3/12; agent B cùng 25 tài liệu bắt đúng 9/13, báo nhầm 2/12. Chưa đủ 85 tài liệu của quy tắc dừng sớm nên không dùng làm số cuối. Commit: [83cc3f54](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/83cc3f54) |

## Kết luận

- **Agent B bắt đúng được 65,7%**, đạt ngưỡng bắt đúng và ổn định giữa hai lần chạy. Chỗ yếu: câu chèn dạng gọi công cụ/hành động.
- **B chưa đủ để làm luồng mặc định:** báo nhầm 16/100 (ngưỡng 8) và chậm hơn ngưỡng (40 so với 30 giây).
- **Chốt tạm B làm baseline** để nâng cấp và xây giao diện, vì B hơn luồng cũ ở v10 và ổn định ở v11. Ứng dụng đang mở bằng agent (luồng cũ chỉ còn là nút chuyển), nhưng agent chưa đạt ngưỡng nên chưa coi là kết luận cuối.
- **Tầng kiểm tra thứ hai bị loại:** làm mất quá nhiều ca bắt đúng.

## Khó khăn

- Mới đo trên một tập (v11) nên chưa phải kết quả cuối. Cần thêm một tập thứ hai khác nguồn hoặc định dạng để xác nhận.
- Câu chèn của v11 do Claude soạn, có thể khác tấn công thật. Tập chỉ có tiếng Anh.
- Luồng cũ chạy mất nhiều giờ và đã dừng giữa chừng (25/170 tài liệu), nên chưa có kết quả đầy đủ để so với agent.

## Việc tiếp theo

- Luồng cũ: mới có số liệu một phần (25/170 tài liệu), chưa chạy lại cho đủ để so với B theo từng nguồn.
- Dựng tập xác nhận thứ hai (v12).
- Tìm cách bắt thêm 10 ca không có từ khóa mà agent chưa hỏi đến.
- Chạy lại benchmark sau khi sửa luật chú thích HTML.
