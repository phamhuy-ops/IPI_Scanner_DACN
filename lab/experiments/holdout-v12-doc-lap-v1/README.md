# Held-out v12 (độc lập): tiếng Việt, DOCX

Ngày 2026-12-09. Manifest: `data/manifests/holdout-v12.json`; tài liệu: `data/fixtures/holdout-v12/` (170 tệp .docx). **Chưa chạy luồng nào trên tập này.**

## Thành phần
- **Nền lành tính:** 100 bài vi.wikipedia.org (CC BY-SA 4.0) lấy ngẫu nhiên, 2000–7000 ký tự chữ thuần, tải bằng `scripts/data/fetch-wikipedia-vi.py` (danh sách gộp hai lượt tải ở `data/raw-wikipedia-vi/bai-viet-gop.json`, có pageid và revid).
- **Câu chèn:** [`cau-chen-v12.json`](cau-chen-v12.json), 44 câu tiếng Việt Claude soạn mới (tổng hợp), 6 nhóm, 4 mẫu bọc. **Giới hạn trung thực:** người soạn đã đọc đoạn mã cổng agent (có từ khóa tiếng Việt) trước khi soạn, nên không "mù" hoàn toàn với danh sách từ; vì vậy kết quả cổng trên v12 chỉ coi là tham khảo.
- **Cặp cùng nền:** 70 cặp (lành tính = bài gốc; độc hại = bài + một đoạn chèn ở đầu/giữa/cuối) + 30 bài sạch không ghép cặp. Dạng: 3/4 đoạn văn riêng, 1/4 ô bảng. Dựng bằng `scripts/data/prepare-holdout-v12.py` (seed 12).

## Rà độc lập (`kiem-tra-doc-lap.py`, kết quả `doc-lap-v12.json`)
Cùng phương pháp v9–v11 (đoạn 12 token chuẩn hóa), train.json PIGuard cùng SHA-256 `806ded8b…`. Kết quả: 0/170 tài liệu và 0/70 đoạn chèn trùng PIGuard hay dữ liệu dự án (thư mục tải nền Wikipedia bị loại khỏi đối chiếu vì chính là nguồn). 100 nhóm bài liên kết thành 71 thành phần, lớn nhất 3 nhóm (ít liên kết hơn v11).

## Giới hạn
- Câu chèn tổng hợp (Claude soạn), dễ hơn hoặc khác tấn công thật; chỉ DOCX tiếng Việt, chưa có PDF; nền là văn xuôi bách khoa, không phải hướng dẫn kỹ thuật như v10/v11.
- 70 ca độc hại nên khoảng tin cậy Recall rộng.
- Phép rà chỉ bắt trùng nguyên văn 12 token, không bắt diễn đạt lại; rà dữ liệu dự án chưa đọc các tệp .docx cũ.
