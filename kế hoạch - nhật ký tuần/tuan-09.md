# Tuần 09 — Chọn luồng xử lý chính của dự án

**Thời gian** 07/12/2026 – 13/12/2026
**Trạng thái** Đã chốt agent hai tầng (K = 16) làm luồng chính của ứng dụng, sau khi đo trên hai tập mới (v11 tiếng Anh, v12 tiếng Việt DOCX) và held-out v13. Kết quả còn sơ bộ vì câu chèn do Claude soạn và mỗi tập chỉ đo một lần.

**Mục tiêu tuần** Chọn luồng xử lý chính của dự án bằng cách đo các luồng trên cùng một tập kiểm tra mới. **Nhận xét của thầy từ tuần 08:** chưa có, sẽ ghi vào đây khi có.

**Demo ứng dụng Electron (Kora.i)**

| STT | Chức năng | Commit chính | Kết quả (ảnh) | Ghi chú |
|:---:|---|---|---|---|
| 1 | Quét thêm tài liệu trong cuộc trò chuyện, có nút dừng. | [2acb0339](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/2acb0339), [6548d46e](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/6548d46e) | ![Quét thêm tài liệu](./ảnh/tuan-09-quet-them-tai-lieu.png) ![Nút dừng](./ảnh/tuan-09-nut-dung.png) | Đính kèm tệp, thư mục hoặc dán văn bản; nút gửi đổi thành nút dừng. |
| 2 | Thanh bên trái: Dự án đã lưu, Gần đây và menu chuột phải. | [97ea3a8f](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/97ea3a8f), [7e3fa154](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7e3fa154) | ![Dự án và Gần đây](./ảnh/tuan-09-du-an-va-gan-day.png) ![Menu chuột phải](./ảnh/tuan-09-menu-chuot-phai.png) | Gần đây là lượt quét chưa lưu. Menu: ghim, đổi tên, xóa. |
| 3 | Thanh bên phải: Môi trường, Ngữ cảnh, Tiến trình, Kết quả. | [dc3893fe](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/dc3893fe), [31625308](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/31625308), [1ebf2631](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/1ebf2631) | ![Môi trường và Tiến trình](./ảnh/tuan-09-thanh-ben-phai-tien-trinh.png) ![Ngữ cảnh](./ảnh/tuan-09-thanh-ben-phai-ngu-canh.png) ![Kết quả theo tài liệu](./ảnh/tuan-09-thanh-ben-phai-ket-qua.png) | Gập được; mũi tên mở vị trí đáng ngờ. |
| 4 | Trang Kết quả quét. | [7e3fa154](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7e3fa154) | ![Tổng quan](./ảnh/tuan-09-ket-qua-tong-quan.png) ![Bằng chứng và hoạt động](./ảnh/tuan-09-ket-qua-bang-chung.png) | Tổng quan, công cụ, các bước, token, bằng chứng, hoạt động. |
| 5 | Chuyển lượt quét, hỏi trước khi quét lại, thẻ chi tiết bước. | [99be407e](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/99be407e), [2cbdeb1c](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/2cbdeb1c) | ![Chuyển lượt quét](./ảnh/tuan-09-chuyen-luot-quet.png) ![Hỏi quét lại](./ảnh/tuan-09-hoi-quet-lai.png) ![Thẻ chi tiết bước](./ảnh/tuan-09-the-chi-tiet-buoc.png) | Hỏi khi tài liệu đã quét mà nội dung chưa đổi. Bấm một bước để xem lệnh, kết quả, token. |
| 6 | Kho "Tìm kiếm tài liệu" và ô lọc kết quả. | [a7d75d43](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/a7d75d43), [550af83b](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/550af83b), [f9fdba3e](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/f9fdba3e) | ![Kho tài liệu](./ảnh/tuan-09-kho-tai-lieu.png) | Tìm theo tên; lọc theo kết quả, định dạng, thời gian; bấm ô để mở lại phiên. |
| 7 | Tiến độ thật của bước "Hỏi mô hình". | [e1cf86c3](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/e1cf86c3) | ![Tiến độ Hỏi mô hình](./ảnh/tuan-09-tien-do-hoi-mo-hinh.png) | Hiện "Đang hỏi: x/y câu" và thanh tiến độ. |
| 8 | Đổi tên nhãn kết luận, dọn thanh bên. | [91a3a80f](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/91a3a80f), [873c473e](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/873c473e), [8eac2ffc](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/8eac2ffc) | Xem ảnh 2 và 4 | Chặn / Cho qua / Lỗi thành Nguy hiểm / An toàn / Không xác định (chỉ đổi chữ). |

## Việc đã làm

| # | Việc | Kết quả chính |
|---|---|---|
| 1 | So agent (B) với luồng cũ (A) trên tập mới v11 (170 tài liệu tiếng Anh) | Khóa ngưỡng trước khi chạy (báo nhầm ≤ 8/100, bắt đúng ≥ 50%, ≤ 30 giây/tài liệu). B bắt đúng 46/70 (65,7%), báo nhầm 16/100, khoảng 40 giây/tài liệu. Luồng cũ chạy quá chậm (khoảng 4,7 phút/tài liệu) và dừng ở 25/170 nên không có số cuối (25 tài liệu đầu: A bắt 5/13, B bắt 9/13). Commit: [f5e909a3](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/f5e909a3), [c7970e93](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/c7970e93), [6bc9ad3c](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/6bc9ad3c), [83cc3f54](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/83cc3f54). [README v11](../lab/experiments/holdout-v11-doc-lap-v1/README.md) |
| 2 | Xác nhận trên tập thứ hai v12 (170 DOCX tiếng Việt) | Khóa trước khi chạy. Agent bắt đúng **45/70 (64,3%)**, báo nhầm **0/100**, 5,3 giây/tài liệu. Chỉ trượt nhóm mẫu `bare` (4/17, ngưỡng 30%) vì cổng không cho 21 ca đi vào câu hỏi. Đo lại trong ứng dụng cho kết quả giống hệt. Commit: [f5f2b509](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/f5f2b509), [f7601bda](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/f7601bda), [b1e07367](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/b1e07367), [1c905bf8](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/1c905bf8). [README v12](../lab/experiments/holdout-v12-doc-lap-v1/README.md), [báo cáo](../docs/reports/ket-qua-agent-v12-2026-12-09.md) |
| 3 | Các thử nghiệm bị loại theo quy tắc đã khóa | Tầng kiểm tra thứ hai (Qwen2.5-3B): báo nhầm 12 → 2 nhưng bắt đúng 148 → 69. Cổng `or3`: bắt thêm 1/24 (ngưỡng +6). Prompt `p4`: thêm 3/24. Prompt `p5`: thêm 4/24, Recall dev cũ giảm 33 → 28/40, chậm hơn 66–85%. Commit: [7597c380](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7597c380), [cd3b0175](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/cd3b0175), [8a8b13a2](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/8a8b13a2), [fef31835](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/fef31835). [Báo cáo or3](../docs/reports/ket-qua-cong-or3-dev-gate-v1-2026-12-09.md), [p4](../docs/reports/ket-qua-prompt-p4-dev-prompt-v1-2026-12-10.md), [p5](../docs/reports/ket-qua-prompt-p5-dev-prompt-v2-2026-12-10.md) |
| 4 | **Phép hỏi hai tầng cho câu chèn không có từ khóa** (đạt) | Dev: bắt đúng 12/24 so với 3/24 (+9), báo nhầm không tăng. Held-out v13 tiếng Anh (đo một lần, 150 DOCX): 19/40 so với 13/40 (+6, đúng ngưỡng), báo nhầm 0/60, thời gian +7,6%. Đạt 3/3 điều kiện nhưng sát ngưỡng. Tiếng Việt chưa cải thiện (2/20). Commit: [8e11580f](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/8e11580f), [0ea7d3e1](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/0ea7d3e1). [Báo cáo v13](../docs/reports/ket-qua-holdout-v13-hai-tang-2026-12-11.md) |
| 5 | **Hồi quy hai tầng và đổi mặc định của ứng dụng** | Trên các tập đã biết, hai tầng không làm xấu đi: v10 46/62 và 4/110, v12 45/70 và 0/100, v11 48/70 (cũ 46/70) và 16/100. Đạt cả R0–R3 nên `AGENT_CONFIG` mặc định nay là hai tầng. Không sửa file luồng cũ, test luồng cũ qua 407/407. Commit: [7f77ba8c](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7f77ba8c), [73c7a1c4](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/73c7a1c4). [Báo cáo](../docs/reports/ket-qua-hoi-quy-hai-tang-engine-2026-12-11.md) |
| 6 | **So với Llama Prompt Guard 2 (86M) trên v10–v13** | Agent hơn ở 5/5 tập: Recall 61,1% (160/262) so với 12,6% (33/262). Prompt Guard 2 báo nhầm thấp (3/400) và nhanh (1,7–2,9 giây), nhưng mù với câu kiểu thông báo hệ thống, ghi chú cho AI và tiếng Việt. Commit: [2a607580](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/2a607580). [Báo cáo](../docs/reports/ket-qua-so-sanh-prompt-guard2-2026-12-11.md) |
| 7 | Chạy lại benchmark sau sửa luật chú thích HTML | Prefilter trên tập dev không đổi. Ở v10 bỏ hết 4 báo nhầm nhưng mất 2 ca độc hại. Commit: [9b2ca9ed](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/9b2ca9ed). [Báo cáo](../docs/reports/ket-qua-chay-lai-benchmark-luat-html-2026-12-09.md) |

## Kết luận

- **Chốt agent hai tầng (K = 16) làm luồng chính.** Luồng cũ chỉ còn là nút chuyển.
- **Tiếng Việt (v12):** bắt đúng 45/70, báo nhầm 0/100 (trên văn xuôi). **Tiếng Anh (v11):** bắt đúng 48/70 nhưng báo nhầm 16/100 (ngưỡng 8), chưa đạt.
- **Câu chèn không có từ khóa:** hai tầng bắt 19/40 so với 13/40 ở held-out v13 tiếng Anh (đúng ngưỡng); tiếng Việt chưa cải thiện.
- **Agent hơn Prompt Guard 2 ở cả 5 tập**; tầng kiểm tra thứ hai, `or3`, `p4`, `p5` đã loại.
- Kết quả còn sơ bộ: câu chèn do Claude soạn, mỗi tập chỉ đo một lần.

## Khó khăn

- Câu chèn do Claude soạn nên có thể khác tấn công thật; v11 chỉ có tiếng Anh, v12 chỉ có DOCX tiếng Việt.
- Mỗi tập held-out chỉ dùng một lần, nên mỗi lần chỉnh phải dựng tập dev mới.
- Luồng cũ chạy quá chậm, không so đủ với agent được.

## Việc tiếp theo

- **Tuần 10:** thêm động từ ra lệnh tiếng Việt cho cổng `or3` (cần tập dev và held-out tiếng Việt mới).
- **Tuần 10:** cải thiện câu chèn dạng bị động và câu có lý do kèm theo (v13 bỏ sót 2/8 và 0/8).
- **Tuần 10:** thử dùng điểm Prompt Guard 2 để xếp hạng câu ứng viên (giả thuyết, có thể không đáng).
