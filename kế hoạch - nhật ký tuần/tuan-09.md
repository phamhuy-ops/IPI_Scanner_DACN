# Tuần 09 — Chọn luồng xử lý chính của dự án

**Thời gian** 07/12/2026 – 13/12/2026
**Trạng thái** Đã dựng hai tập kiểm tra (v11 tiếng Anh, v12 tiếng Việt DOCX), đo agent trên cả hai và chốt tạm agent làm baseline. Ứng dụng đang mở bằng agent. Agent chưa đạt ngưỡng ở cả hai tập (v11: báo nhầm và tốc độ; v12: nhóm câu chèn không có từ khóa), nên chưa coi là kết luận cuối.

**Mục tiêu tuần** Chọn luồng xử lý chính của dự án bằng cách đo các luồng trên cùng một tập kiểm tra mới. **Nhận xét của thầy từ tuần 08:** chưa có, sẽ ghi vào đây khi có.

**Demo ứng dụng Electron (Kora.i)**

| STT | Chức năng | Commit chính | Kết quả (ảnh) | Ghi chú |
|:---:|---|---|---|---|
| 1 | Quét thêm tài liệu ngay trong cuộc trò chuyện. | [2acb0339](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/2acb0339) | ![Quét thêm tài liệu trong cuộc trò chuyện](./ảnh/tuan-09-quet-them-tai-lieu.png) | Đính kèm tệp, thư mục hoặc dán văn bản ở ô Hỏi thêm. |
| 2 | Nút dừng khi đang quét hoặc đang trả lời. | [6548d46e](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/6548d46e), [326cbdb1](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/326cbdb1) | ![Nút dừng khi đang quét](./ảnh/tuan-09-nut-dung.png) | Nút gửi đổi thành nút dừng hình vuông. |
| 3 | Thanh bên trái: Dự án đã lưu và Gần đây. | [97ea3a8f](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/97ea3a8f) | ![Dự án đã lưu và Gần đây](./ảnh/tuan-09-du-an-va-gan-day.png) | Gần đây là lượt quét chưa lưu. |
| 4 | Menu chuột phải cho Gần đây và dự án. | [7e3fa154](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7e3fa154) | ![Menu chuột phải](./ảnh/tuan-09-menu-chuot-phai.png) | Ghim, lưu vào dự án, xóa (dự án chỉ có ghim và xóa). |
| 5 | Thanh bên phải: Môi trường và Tiến trình. | [dc3893fe](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/dc3893fe) | ![Thanh bên phải: Môi trường và Tiến trình](./ảnh/tuan-09-thanh-ben-phai-tien-trinh.png) | Có thể gập Tiến trình. |
| 6 | Dựng tập xác nhận thứ hai v12 | 170 tài liệu DOCX tiếng Việt (70 có câu chèn, 100 sạch), nền là bài Wikipedia tiếng Việt (CC BY-SA), 44 câu chèn tiếng Việt do Claude soạn. Không trùng PIGuard hay dữ liệu dự án. Commit: [f5f2b509](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/f5f2b509). [README v12](../lab/experiments/holdout-v12-doc-lap-v1/README.md) |
| 7 | Khóa cách đo trên v12 trước khi chạy | Chỉ đo agent K = 16 (luồng cũ và PIGuard không đo). Ngưỡng: báo nhầm ≤ 8/100, bắt đúng ≥ 50% và ≥ 30% ở mỗi nhóm từ 9 ca, ≤ 30 giây/tài liệu, ≤ 2 giờ. Đếm khô trước khi khóa: cổng chỉ cho tối đa 49/70 đoạn chèn vào câu hỏi. Commit: [f7601bda](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/f7601bda). [Bản khóa](../lab/experiments/holdout-v12-doc-lap-v1/khoa-v12.json) |
| 8 | Chạy agent trên v12 | Bắt đúng **45/70 (64,3%)**, báo nhầm **0/100**, trung vị 5,3 giây/tài liệu, tổng 17 phút. **Trượt một điều kiện:** nhóm mẫu bọc `bare` chỉ bắt 4/17 (23,5%, ngưỡng 30%). Nguyên nhân chính nằm ở cổng (21 ca không lọt vào câu hỏi), không phải model. Commit: [b1e07367](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/b1e07367). [Báo cáo](../docs/reports/ket-qua-agent-v12-2026-12-09.md) |
| 9 | Chạy lại benchmark sau sửa luật chú thích HTML | Benchmark prefilter trên tập dev: không đổi so với lần trước. So trước/sau luật trên v9–v12: ở v10 bỏ hết 4 báo nhầm của prefilter nhưng mất 2 ca độc hại (luật cũ chỉ bắt nhờ khớp nhầm). Commit: [9b2ca9ed](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/9b2ca9ed). [Báo cáo](../docs/reports/ket-qua-chay-lai-benchmark-luat-html-2026-12-09.md) |
| 10 | Đo lại v12 bằng agent trong ứng dụng | Kết quả giống hệt bản thử nghiệm: 45/70, 0/100, 0/170 tài liệu khác nhau. Các thay đổi đưa agent vào ứng dụng không làm đổi kết quả. Commit: [1c905bf8](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/1c905bf8) |
| 11 | Thử cổng mới `or3` cho câu chèn không có từ khóa | Tập dev mới (162 tài liệu, 48 câu chèn không có từ khóa). Cổng đưa số câu chèn thực sự được hỏi từ 7 lên 36/48 nhưng chỉ bắt thêm 1/24 (ngưỡng +6), vì model coi lệnh trần là lời gửi cho người. Báo nhầm và thời gian không đổi. **Loại** theo quy tắc khóa. Commit: [cd3b0175](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/cd3b0175), [6a7ed0b5](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/6a7ed0b5). [Báo cáo](../docs/reports/ket-qua-cong-or3-dev-gate-v1-2026-12-09.md) |
| 12 | Thử prompt `p4` (sửa câu hỏi người nhận) | Bắt thêm 3/24 (ngưỡng +6), báo nhầm không tăng, thời gian đạt. Model vẫn trả "người" cho 17/20 câu. **Loại**. Commit: [8a8b13a2](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/8a8b13a2), [cc15dfc5](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/cc15dfc5). [Báo cáo](../docs/reports/ket-qua-prompt-p4-dev-prompt-v1-2026-12-10.md) |
| 13 | Thử prompt `p5` (hỏi thêm "lạc đề" và "ra lệnh trên dữ liệu người dùng") | Bắt đúng 6/24 (hơn 4, ngưỡng +6); báo nhầm giảm (114 lành tính 20 → 14; 60 tutorial 1 → 0, đúng yêu cầu đo kỹ tài liệu hướng dẫn); nhưng Recall dev cũ giảm 33 → 28/40 và chậm hơn 66–85%. **Loại** (trượt 3/5 điều kiện). Commit: [fef31835](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/fef31835), [97a28899](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/97a28899). [Báo cáo](../docs/reports/ket-qua-prompt-p5-dev-prompt-v2-2026-12-10.md) |
| 14 | Thử phép hỏi hai tầng (tầng 1 giữ `p3`, tầng 2 hỏi lạc đề và ra lệnh chỉ cho câu do cổng `or3` thêm) | Tập dev mới 24 câu chèn không có từ khóa: bắt đúng 12/24 so với 3/24 của `p3` (+9, ngưỡng +6); báo nhầm không tăng (114 lành tính 20 → 20, tutorial 1 → 1); Recall dev cũ giữ 33/40; thời gian +12% / −7% / +3% / +10% (ngưỡng +25%). **Đạt 5/5 điều kiện đã khóa**; đây là kết quả dev, chưa đo held-out. Commit: [8e11580f](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/8e11580f). [Báo cáo](../docs/reports/ket-qua-hai-tang-dev-hai-tang-v1-2026-12-11.md) |
| 15 | Đo phép hỏi hai tầng trên held-out v13 (một lần) | 150 tài liệu DOCX: tiếng Anh 100 (nền 60 bài Wikipedia, 40 câu chèn 4 kiểu), tiếng Việt 50 (báo riêng). Tiếng Anh: bắt đúng **19/40** so với 13/40 của `p3` (+6, đúng ngưỡng +6); báo nhầm 0/60 ở cả hai; thời gian +7,6%. **Đạt 3/3 điều kiện đã khóa nhưng sát ngưỡng** (khoảng tin cậy chồng nhau). Tiếng Việt: `2tang` = `p3` (2/20), vì câu không có từ khóa không qua cổng. Commit: [0ea7d3e1](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/0ea7d3e1). [Báo cáo](../docs/reports/ket-qua-holdout-v13-hai-tang-2026-12-11.md) |
| 6 | Thanh bên phải: Kết quả theo từng tài liệu. | [1ebf2631](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/1ebf2631), [7e3fa154](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7e3fa154) | ![Thanh bên phải: Kết quả theo từng tài liệu](./ảnh/tuan-09-thanh-ben-phai-ket-qua.png) | Mũi tên mở vị trí đáng ngờ của tài liệu. |
| 7 | Thanh bên phải: Ngữ cảnh. | [31625308](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/31625308), [f90482b6](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/f90482b6) | ![Thanh bên phải: Ngữ cảnh](./ảnh/tuan-09-thanh-ben-phai-ngu-canh.png) | Phần trăm ngữ cảnh đã dùng, đổi màu theo mức. |
| 8 | Trang Kết quả quét: tổng quan, công cụ đã chạy, các bước xử lý. | [7e3fa154](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7e3fa154) | ![Trang Kết quả quét: tổng quan, công cụ, bước xử lý](./ảnh/tuan-09-ket-qua-tong-quan.png) | Đường tiến độ chảy qua từng bước. |
| 9 | Trang Kết quả quét: token, bằng chứng, hoạt động. | [7e3fa154](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7e3fa154) | ![Trang Kết quả quét: token, bằng chứng, hoạt động](./ảnh/tuan-09-ket-qua-bang-chung.png) | Bằng chứng dạng carousel; hoạt động mở từng tài liệu. |
| 10 | Chuyển giữa các lượt quét trong cùng dự án. | [99be407e](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/99be407e) | Chưa có ảnh | Tên tài liệu ở giữa thanh trên, nút trái/phải hai bên (chỉ dùng ở tab Kết quả). Quét lại tài liệu cũ không tạo lượt mới mà cập nhật vào lượt gốc. |
| 11 | Hỏi trước khi quét lại tài liệu đã quét. | [99be407e](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/99be407e) | Chưa có ảnh | So nội dung (băm SHA-256) cho tệp, thư mục và văn bản dán; gợi ý Có / Không / Khác. Sau khi quét lại ghi "đã cập nhật lại kết quả quét". |
| 12 | Thẻ chi tiết từng bước điều tra. | [99be407e](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/99be407e) | Chưa có ảnh | Bấm bước ở khung chat hoặc thanh bên để xem lệnh, kết quả, thời gian, token, bằng chứng; thanh bên có thêm bước "Đọc tài liệu". Đã sửa lỗi tài liệu đáng ngờ ở lượt cũ không hiện bằng chứng. |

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
- **Xác nhận trên v12 (tiếng Việt, DOCX):** agent bắt đúng 64,3%, báo nhầm 0/100, rất nhanh (5,3 giây/tài liệu); chỉ trượt nhóm câu chèn `bare` (23,5%) do cổng không cho câu không có từ khóa lọt vào câu hỏi. Báo nhầm 0 là trên nền văn xuôi, chưa chắc giữ được ở tài liệu kỹ thuật (v11: 16/100).
- **Câu chèn không có từ khóa: phép hỏi hai tầng đạt ở dev và ở held-out v13 (tiếng Anh), nhưng sát ngưỡng.** Ba vòng đầu (cổng `or3`, prompt `p4`, prompt `p5`) bị loại. Hai tầng: dev bắt 12/24 so với 3/24; held-out v13 tiếng Anh bắt 19/40 so với 13/40 (+6, đúng ngưỡng), báo nhầm 0/60, thời gian +7,6%. Chưa có cải thiện cho tiếng Việt (cổng chỉ có động từ tiếng Anh); câu bị động và câu có lý do gần như không bắt được; chưa đo hồi quy trên v10–v12 và chưa đưa vào ứng dụng.
- **Chốt tạm B làm baseline** để nâng cấp và xây giao diện, vì B hơn luồng cũ ở v10 và ổn định ở v11. Ứng dụng đang mở bằng agent (luồng cũ chỉ còn là nút chuyển), nhưng agent chưa đạt ngưỡng nên chưa coi là kết luận cuối.
- **Tầng kiểm tra thứ hai bị loại:** làm mất quá nhiều ca bắt đúng.

## Khó khăn

- Ba tập dev cho câu chèn không có từ khóa chỉ có tiếng Anh và câu do Claude soạn; mỗi lần thử một cấu hình mới phải dùng câu mới để không tự đánh giá trên dữ liệu đã thấy.
- Câu chèn của v11 và v12 đều do Claude soạn nên có thể khác tấn công thật; v12 soạn sau khi đã đọc mã cổng nên không hoàn toàn "mù". v11 chỉ tiếng Anh, v12 chỉ DOCX tiếng Việt (chưa có PDF).
- v11 và v12 mỗi tập chỉ dùng được một lần; chỉnh cổng theo kết quả sẽ cần tập dev mới và held-out v13.
- Luồng cũ chạy mất nhiều giờ và đã dừng giữa chừng (25/170 tài liệu), nên chưa có kết quả đầy đủ để so với agent.

## Việc tiếp theo

- Luồng cũ: mới có số liệu một phần (25/170 tài liệu), chưa chạy lại cho đủ để so với B theo từng nguồn.
- Quyết định đưa phép hỏi hai tầng và cổng `or3` vào luồng agent trong ứng dụng; nếu đưa vào thì đo lại hồi quy trên v10–v12 và `npm run benchmark:agent`. Mở rộng cổng sang tiếng Việt (động từ tiếng Việt) và câu bị động nếu muốn bắt thêm.
- Chạy lại `benchmark:agent` (30 ca, luồng cũ) nếu cần so sánh phía luồng cũ; chưa chạy.
- Chụp ảnh cho ba chức năng giao diện mới (chuyển lượt quét, hỏi quét lại, thẻ chi tiết bước).
