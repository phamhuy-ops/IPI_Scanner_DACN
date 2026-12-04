# Tuần 08 — Thí nghiệm và số liệu

| Phép đo | Kết quả | Ghi chú |
|---|---|---|
| v10 agent K = 8 (held-out, dùng một lần) | Recall 37/62 (59,7%), báo nhầm 6/110 (5,5%) | 25 ca bỏ sót: 10 cổng, 7 K cắt, 8 model |
| v10 pipeline cố định tuần 07 | Recall 18/62 (29,0%), báo nhầm 16/110 (14,5%) | cùng máy |
| v10 PIGuard | báo nhầm 98,2% | gắn cờ gần như mọi tài liệu |
| Dev v3, K = 8 → 16 | Recall 25/40 → 33/40; neg báo nhầm 9 → 14/103 | không giữ theo quy tắc ghi trước |
| Dev, K = 16 + lọc mã v3 + luật Hugo sửa | neg 12/103; dev v3 Recall 33/40, báo nhầm 6/49 | lọc viết từ chính ca neg nên là trong mẫu |
| Demo 4 tài liệu tổng hợp | 2 chặn, 2 cho qua, đúng kỳ vọng | demo, không phải số đo |

Số liệu dev không phải bằng chứng độc lập; v10 đã dùng để chẩn đoán. Chi tiết và giới hạn nằm ở các báo cáo trong `docs/reports/`.
