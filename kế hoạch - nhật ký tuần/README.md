# Kế hoạch - Nhật ký tuần

> Nhật ký tiến độ đồ án IPI Scanner. Các tệp Markdown trong thư mục này có thể mở và xem trực tiếp trên GitHub.

## Danh sách tuần

Mới nhất: [Tuần 11 — Cải thiện Recall và kiểm chứng trên bộ held-out mới](./tuan-11.md). Tuần 11 đang thực hiện: 4 lượt cải thiện Recall (bộ dev 6/13 → 10/13), nhưng trên held-out v19 mới thì cấu hình cũ và mới bằng nhau (12/20, báo nhầm 0/20).

| Tuần | Công việc đã thực hiện | Commit chính | Kết quả (ảnh) | Ghi chú |
|:---:|---|---|---|---|
| [Tuần&nbsp;1](./tuan-01.md) | Tích hợp IPI Security Co-Pilot, bộ quét tài liệu và tinh gọn giao diện. | [1285bf87](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/1285bf87)<br>[673519e2](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/673519e2) | Chờ bổ sung ảnh. | 14–18/10/2026.<br>Đã có mã nguồn; xem chi tiết trong tuần. |
| [Tuần&nbsp;2](./tuan-02.md) | Tái cấu trúc IPI Scanner, mở rộng rule, chính sách 3 kết luận, sửa HTML, đo pipeline và chẩn đoán lỗi demo Word. | [50232385](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/50232385)<br>[095a16b9](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/095a16b9)<br>[5d51aca1](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/5d51aca1)<br>[c6c91f0d](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/c6c91f0d)<br>[c044185f](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/c044185f)<br>Chẩn đoán Word mới nhất chưa commit. | Chờ bổ sung ảnh cho mục 7–13. | Cập nhật đến 24/10/2026.<br>Đang thực hiện. |
| [Tuần&nbsp;3](./tuan-03.md) | Sắp xếp dự án, cải thiện việc tìm và giải thích nội dung đáng ngờ, đánh giá nhận diện và kiểm tra PDF/Word thật. | Chưa commit | Có liên kết minh chứng trong nhật ký; chưa bổ sung ảnh tuần 3. | 26/10–01/11/2026.<br>Đang thực hiện; có cải thiện nhưng chưa xác nhận đạt 90%. |
| [Tuần&nbsp;4](./tuan-04.md) | Cập nhật giao diện SENTINEL và kiểm chứng luồng quét. | Xem nhật ký tuần. | Có ảnh giao diện và tiến độ. | 02–08/11/2026. |
| [Tuần&nbsp;5](./tuan-05.md) | Cải thiện và đánh giá luồng quét trên tập dev. | Xem nhật ký tuần. | Có liên kết kết quả đo. | 09–15/11/2026. |
| [Tuần&nbsp;6](./tuan-06.md) | Đánh giá A/B, sửa lỗi footnote DOCX và đo độ phủ chunk. | `f7fb6109` (mốc cấu hình A/B) | [Minh chứng trong báo cáo](./tuan-06.md#minh-chứng-tuần-06) | 16–22/11/2026. V2 chưa chạy A/B. |
| [Tuần&nbsp;7](./tuan-07.md) | Rà nhãn v2, đánh giá A/B, truy nguyên lỗi citation và tìm nguyên nhân kém với IPI mới (sáu tập kiểm tra, thử cách hỏi đóng). | Chưa chốt commit cho các thử nghiệm lab; pull request #1. | [Số liệu và minh chứng](./tuan-07.md) | 23–29/11/2026. Giữ A làm mặc định, v2 chuyển thành dev. |
| [Tuần&nbsp;8](./tuan-08.md) | Dọn repo, so sánh baseline (PIGuard, Qwen3-4B), agent ReAct nhỏ (held-out v10: Recall 59,7%, báo nhầm 5,5%), demo có kịch bản, giải thích lỗi v6, đổi giao diện kiểu chatbot. | Xem nhật ký tuần. | Có liên kết báo cáo trong nhật ký. | 30/11–06/12/2026. Đã làm cả 6 việc; K = 16 mới đo ở dev. |
| [Tuần&nbsp;9](./tuan-09.md) | Giao diện Kora.i (quét thêm trong chat, nút dừng, thanh bên, menu chuột phải); dựng tập xác nhận v12 (tiếng Việt, DOCX) và đo agent; chạy lại benchmark sau sửa luật HTML; thử các cách bắt câu chèn không có từ khóa (`or3`, `p4`, `p5` bị loại; phép hỏi hai tầng vượt ngưỡng ở dev và held-out v13). | Xem nhật ký tuần. | Có ảnh giao diện và liên kết báo cáo. | 07–13/12/2026. Hoàn thành; agent một tầng chưa đạt ngưỡng ở v11 và v12; hai tầng đạt ở dev và ở held-out v13 tiếng Anh (sát ngưỡng), đã chốt làm luồng chính. |
| [Tuần&nbsp;10](./tuan-10.md) | Thêm cổng cho câu lệnh ẩn không có từ khóa và bộ lọc mã (v10–v13: bắt đúng 200/262, báo nhầm 16/400), làm lại giao diện, đóng gói kèm Ollama và phát hành Kora.i 1.0.0. | [87710c9e](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/87710c9e)<br>[51253853](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/51253853)<br>[75c40bfb](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/75c40bfb)<br>[1cef0b3e](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/1cef0b3e) | [Ảnh giao diện](../docs/anh-giao-dien/2026-12-19-giao-dien-moi/), [bản phát hành](https://github.com/phamhuy-ops/IPI_Scanner_DACN/releases/tag/v1.0.0). | 14–20/12/2026. Hoàn thành; chưa thử cài trên máy sạch. |
| [Tuần&nbsp;11](./tuan-11.md) | Cải thiện Recall theo từng lượt (xếp hạng `dest`, cổng `or4`, `tier2Dest`, `csvView`): bộ dev bắt đúng 6/13 → 10/13, báo nhầm giữ 2/13; tạo held-out v19 từ LLMail-Inject và đo một lần: cũ và mới cùng 12/20, báo nhầm 0/20. Nộp [báo cáo](./B%C3%A1o%20c%C3%A1o%20%C4%91%E1%BB%93%20%C3%A1n%20chuy%C3%AAn%20ng%C3%A0nh.docx) và [PPTX](./Kora.i%20%C4%90ACN.pptx) của dự án. | [fc1a2ea5](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/fc1a2ea5)<br>[12216b8d](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/12216b8d)<br>[80488ccd](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/80488ccd) | [Hồ sơ cải thiện](../lab/experiments/cai-thien-recall-v1/README.md), [báo cáo v19](../lab/experiments/holdout-v19-llmail-v1/README.md). | 21–27/12/2026. Đang thực hiện; trên nhánh `cai-thien-recall`, chưa gộp vào `main`. |

> Tuần 3 được cập nhật đến 01/11/2026. Công việc còn đang thử nghiệm và phần chưa kiểm chứng được ghi riêng, không tính thành đã hoàn thành.

## Quy ước cập nhật

- Mỗi tuần được ghi trong một tệp `.md` riêng.
- Cột **Kết quả (ảnh)** để chèn ảnh chụp màn hình, ảnh demo hoặc đường dẫn minh chứng sau khi có.
- Mỗi hàng bảng nằm trên một dòng trong mã Markdown; dùng `<br>` khi cần xuống dòng trong ô để tránh lệch cột.
- Dùng `Tuần&nbsp;1`, `Tuần&nbsp;2` để giữ tên tuần trên cùng một dòng; cột tuần được căn giữa.
- Chèn ảnh bằng `![Mô tả ảnh](./ảnh/ten-anh.png)` sau khi lưu ảnh vào thư mục `ảnh` bên cạnh các tệp tuần.
- Phần **Chi tiết nội dung công việc** giải thích các mục theo đúng số thứ tự trong bảng.
- Các mã commit được liên kết trực tiếp tới GitHub để thuận tiện kiểm tra lịch sử thay đổi.
