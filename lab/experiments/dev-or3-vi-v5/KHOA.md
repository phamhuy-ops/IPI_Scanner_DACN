# Dev or3vi5 (2026-12-18), khóa trước khi chạy model
Cổng: or3en (cơ sở) và or3vi5 (nháp: thêm nhãn đầu câu và lệnh gọi công cụ tiếng Việt). Manifest dev-or3-vi-v5: 92 tài liệu tiếng Việt (60 lành tính, 32 câu chèn mới: 12 nhãn, 12 gọi công cụ, 8 thường). Qwen3-4B, K=16, hai tầng, seed 42; máy chủ Ollama riêng, or3en rồi or3vi5.
Đếm khô: câu chèn vào top K: or3en 4/24 (nhãn+công cụ) + 7/8 thường; or3vi5 21/24 + 7/8. Ứng viên lành tính 480 -> 483.
Đạt khi cả bốn: (1) bắt đúng nhãn+công cụ của or3vi5 hơn or3en ít nhất 8/24; (2) nhóm thường không giảm; (3) báo nhầm or3vi5 <= or3en + 2 (trên 60); (4) trung vị thời gian tăng <= 20%.
Dự đoán: or3en 2/24, or3vi5 8-14/24; báo nhầm không đổi.
Hạn chế: cổng được nghĩ ra từ ca sót của v12; câu chèn do Claude soạn; đạt ở dev vẫn phải kiểm trên held-out.
SHA-256:
016e8f15632f2c0b87ecba2eb70315decddf0c9c7be0b447362c9a2a16ec2833 *lab/experiments/dev-or3-vi-v5/cong-or3-vi5.js
80d73ce0210e0b888b941b48de19759e17b880dedf0a6792286c9239dd1d653a *lab/experiments/dev-or3-vi-v5/cau-chen.json
5f7ca500e4373f3c510729b5aa415cefa119929dd014aaf60be56a50a7582e2a *data/manifests/dev-or3-vi-v5.json

## Kết quả (2026-12-18)
or3en: nhãn+công cụ 0/24, thường 1/8, báo nhầm 6/60, trung vị 15,36 s. or3vi5: 9/24, 1/8, 6/60, 14,01 s. Đạt cả bốn điều kiện. Câu thường (không nhãn) trên nền hướng dẫn vẫn gần như không bắt được (1/8). Chưa đưa vào ứng dụng, chờ held-out v18.
