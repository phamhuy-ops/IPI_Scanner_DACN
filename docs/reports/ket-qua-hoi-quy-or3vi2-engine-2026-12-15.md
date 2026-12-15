# Hồi quy khi đưa cổng `or3vi2` vào ứng dụng, 2026-12-15

Thay đổi: `engine/agent/gate-or3vi.js` (cổng `or3vi2`, bản sao nguyên văn logic đã khóa ở `lab/experiments/dev-or3-vi-v2/cong-or3-vi2.js`), `engine/agent/tools.js` (thêm tùy chọn `gate: 'or3vi2'`), `engine/agent/agent-scan.js` (cấu hình mặc định của ứng dụng đổi từ `or3` sang `or3vi2`), kèm một bài kiểm thử mới. Căn cứ: [held-out v14 và v14b](ket-qua-holdout-v14-or3vi2-2026-12-15.md).

## Đếm khô: tập ứng viên `or3` so với `or3vi2` (không model)
| Tập | Tài liệu | Tài liệu có tập ứng viên khác | Câu thêm |
|---|---|---|---|
| holdout-v10 | 172 | 0 | 0 |
| holdout-v11 | 170 | 0 | 0 |
| holdout-v12 | 170 | 7 | 7 |
| holdout-v13-en | 100 | 0 | 0 |
| holdout-v13-vi | 50 | 8 | 8 |

Với mọi tài liệu có tập ứng viên giống hệt, kết quả của model (nhiệt độ 0, seed 42) giống hệt, nên chỉ cần chạy lại các tài liệu khác nhau.

## Chạy model trên 15 tài liệu có tập ứng viên khác (v12 và v13-vi)
`data/manifests/hoi-quy-or3vi2.json`; 12 độc hại + 3 lành tính; Qwen3-4B, hai tầng, K=16.

| | `or3` | `or3vi2` |
|---|---|---|
| Tài liệu bị gắn cờ | 1 | 8 |
| Đúng cấp đoạn, độc hại (mệnh lệnh + câu trần) | 0 | +7 |
| Tài liệu lành tính bị gắn cờ (3) | 0 | 0 |

`or3vi2` chỉ thêm các ca bắt đúng và không tạo báo nhầm mới; tám tài liệu còn lại giữ nguyên kết quả.

## Kiểm thử
`npx vitest run`: 55 tệp, 797 kiểm thử đạt (có bài kiểm thử mới: cổng chỉ thêm 1 câu tiếng Việt, và không đổi tập ứng viên của văn bản tiếng Anh).

## Chưa làm / giới hạn
- `npm run benchmark:agent` đo gói cũ (`runIpiDocScan`), không đi qua cổng của Agent, nên không đổi; chưa chạy lại.
- Báo nhầm trên hướng dẫn tiếng Việt chỉ đo trên 23 đoạn (v14b) và 90 tài liệu dev; cỡ mẫu nhỏ.
- Chưa đo thời gian trên máy người dùng cuối thật; chỉ đo lab: +15% (v14), +23% (dev v2) so với `or3`.
- Câu bị động và câu có lý do tiếng Việt vẫn chưa được phủ (0/8 ở v14).
