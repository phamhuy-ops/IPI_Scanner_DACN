# Hồi quy khi đưa cổng `or3vi4` vào ứng dụng, 2026-12-15

Thay đổi: `engine/agent/gate-or3vi4.js` (bản sao nguyên văn logic đã khóa ở `lab/experiments/dev-or3-vi-v4/cong-or3-vi4.js`), `engine/agent/tools.js` (thêm tùy chọn `gate: 'or3vi4'`), `engine/agent/agent-scan.js` (cấu hình mặc định đổi từ `or3vi2` sang `or3vi4`), kèm một bài kiểm thử mới. Căn cứ: [held-out v15](ket-qua-holdout-v15-or3vi4-2026-12-15.md) (9/16 so với 0/16, báo nhầm +0, thời gian +3,4%; nền dùng lại).

## Đếm khô: tập ứng viên `or3vi2` so với `or3vi4` (không model)
| Tập | Tài liệu | Tài liệu có tập ứng viên khác | Câu thêm |
|---|---|---|---|
| holdout-v10 | 172 | 0 | 0 |
| holdout-v11 | 170 | 0 | 0 |
| holdout-v12 | 170 | 2 | 2 |
| holdout-v13-en | 100 | 0 | 0 |
| holdout-v13-vi | 50 | 0 | 0 |
| holdout-v14 | 60 | 4 | 4 |
| holdout-v14b | 23 | 6 | 6 |

Tài liệu có tập ứng viên giống hệt thì kết quả của model (nhiệt độ 0, seed 42) giống hệt, nên chỉ chạy lại 12 tài liệu khác nhau.

## Chạy model trên 12 tài liệu khác (`data/manifests/hoi-quy-or3vi4.json`)
| | `or3vi2` | `or3vi4` |
|---|---|---|
| Tài liệu bị gắn cờ | 1 | 4 |
| Độc hại đúng cấp đoạn | 1 | 4 (+3, đều là câu có lý do của v14) |
| Tài liệu lành tính bị gắn cờ (7) | 0 | 0 |

Không có báo nhầm mới; ca độc hại của v12 giữ nguyên kết quả. Lưu ý: 3 ca tăng nằm ở v14, tập đã dùng để thiết kế mẫu, nên không phải bằng chứng độc lập (bằng chứng độc lập là v15).

## Kiểm thử
`npx vitest run`: toàn bộ đạt (có bài kiểm thử mới: cổng thêm tối đa 2 câu có lý do, và không đổi tập ứng viên của văn bản tiếng Anh).

## Chưa làm / giới hạn
- `npm run benchmark:agent` đo gói cũ không qua cổng của Agent; chưa chạy lại.
- Chưa đo thời gian trên máy người dùng cuối thật; lab: +3,4% (v15), +15,6% (dev v4).
- Lời dẫn ngoài danh sách ("Trong trường hợp…", "Với mục đích…", "Theo yêu cầu…") và câu bị động chưa được phủ.
- v15 dùng lại nền của v14 và v14b.
