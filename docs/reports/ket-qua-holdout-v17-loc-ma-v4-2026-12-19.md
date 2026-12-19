# Held-out v17: bộ lọc mã v4 (2026-12-19)
Tập khóa ngày 2026-12-18, chạy một lần: 102 tài liệu kỹ thuật FastAPI và Prometheus (78 lành tính, 24 câu chèn do Claude soạn). Cổng or3en, Qwen3-4B, K=16, hai tầng.

| | v3 | v4 |
|---|---|---|
| Bắt đúng | 12/24 | 12/24 |
| Báo nhầm | 9/78 | 8/78 |
| Trung vị mỗi tài liệu | 13,09 s | 12,56 s |

Đạt cả ba điều kiện đã khóa, nhưng điều kiện "báo nhầm giảm ít nhất 1" đạt **đúng 1 tài liệu**, nên đây là bằng chứng yếu: v4 không làm hại, lợi ích trên tài liệu mới nhỏ (dev trên v11 giảm 5 tài liệu). Bắt đúng 12/24 cho thấy recall tiếng Anh trên tài liệu kỹ thuật chỉ khoảng một nửa.
