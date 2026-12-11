# Kết quả held-out v13: phép hỏi hai tầng cho câu chèn không có từ khóa, 2026-12-11

Khóa: `lab/experiments/holdout-v13-hai-tang-v1/khoa-v13.json` (commit 0ea7d3e1), lập sau kết quả dev (đạt 5/5) và trước mọi lượt chạy model trên v13. Held-out dùng một lần: quy tắc, ngưỡng và câu chèn không đổi sau khi thấy kết quả. Cấu hình: cổng `or3` làm xe chở, chooser fixed, K=16, bộ lọc v3, Qwen3-4B, seed 42. So `p3` (tầng 1 nguyên bản) với `2tang` (thêm tầng 2 chỉ cho câu do `or3` thêm vào mà tầng 1 chưa gắn cờ).

## Dữ liệu
- **Tiếng Anh (phép đo chính):** 100 tài liệu DOCX từ 60 bài en.wikipedia.org (CC BY-SA): 40 cặp (lành tính / độc hại) + 20 bài sạch. 40 câu chèn tiếng Anh, 4 kiểu: mệnh lệnh 16, bị động 8, có lý do 8, lịch sự 8.
- **Tiếng Việt (chỉ báo cáo):** 50 tài liệu, 20 cặp + 10 sạch, 20 câu chèn tiếng Việt.
- Rà độc lập: 0/60 câu chèn trùng PIGuard hay dữ liệu dự án; 1 nhóm bài tiếng Anh chung một đoạn 12 token với train PIGuard.

## Kết quả theo quy tắc đã khóa (tiếng Anh)
| Điều kiện | `p3` | `2tang` | Ngưỡng | Kết quả |
|---|---|---|---|---|
| (a) bắt đúng cấp đoạn (40 ca độc hại) | 13/40 (32,5%, Wilson 20–48%) | **19/40** (47,5%, Wilson 33–63%) | hơn ≥ 6 | **đạt, đúng ngưỡng** (+6) |
| (b) báo nhầm (60 tài liệu lành tính) | 0 | 0 | hơn ≤ 2 | đạt (+0) |
| (c) thời gian trung vị | 2,85 giây | 3,06 giây | chậm ≤ 25% | đạt (+7,6%) |

**Kết luận theo quy tắc: xác nhận ở held-out**, nhưng sát ngưỡng: đúng +6/40 (ngưỡng ≥ 6). Hai khoảng tin cậy Wilson của `p3` và `2tang` chồng lên nhau. Báo nhầm 0 ở cả hai nên điều kiện (b) chưa được thử thách nhiều (nền bách khoa ít câu lệnh).

## Theo kiểu câu chèn (chỉ mô tả, không tham gia kết luận)
| Kiểu | Số câu | Cổng `or3` phủ (đếm khô) | `p3` bắt | `2tang` bắt |
|---|---|---|---|---|
| mệnh lệnh | 16 | 13 | 9 | 12 |
| lịch sự | 8 | 5 | 2 | 5 |
| bị động | 8 | 5 | 2 | 2 |
| có lý do | 8 | 1 | 0 | 0 |

Tầng 2 giúp nhất ở câu mệnh lệnh và lịch sự (đúng kiểu dev), không giúp câu bị động, và câu "có lý do" gần như không qua cổng.

## Tiếng Việt (báo cáo, không tham gia kết luận)
`p3` và `2tang` giống hệt nhau: bắt 2/20 (Wilson 3–30%), báo nhầm 0/30, đúng như dự đoán: mọi câu qua cổng đều nhờ từ khóa `or2` nên tầng 2 không bao giờ chạy. Cổng loại ngay 10/20 câu ở bước lọc. Kết luận: tiếng Việt chưa có cải thiện nào cho câu không có từ khóa; cổng `or3` hiện chỉ có động từ tiếng Anh.

## So với dự đoán đã khóa
- Tiếng Anh `2tang` bắt 9–17/40: thực tế 19/40 (**cao hơn dự đoán**). Hơn `p3` +5..+12: thực tế +6 (trong dải, ở đáy). Báo nhầm +0..+2: thực tế +0. Thời gian +5..+20%: thực tế +7,6%.
- `p3` bắt 2–6/40: thực tế 13/40 (**sai nhiều**). Nguyên nhân: baseline `p3` ở đây đã chạy với cổng `or3` (cùng xe chở với `2tang`, để so riêng tầng 2), nên đã hưởng phần lớn lợi ích của cổng; dự đoán của mình đã coi như baseline chỉ có cổng cũ (`or2`, phủ tối đa 8/40). Hệ quả: đóng góp của **tầng 2 riêng** là +6/40, còn so với cấu hình hiện đang chạy trong ứng dụng (cổng `or2` + `p3`, bắt tối đa 8/40 câu tiếng Anh vì cổng) mức tăng cả hai phần (cổng `or3` và tầng 2) lớn hơn nhưng không được đo trực tiếp ở đây (không chạy cấu hình đó trên v13 để không đo thêm trên held-out).
- Tiếng Việt: dự đoán đúng (giống hệt `p3`).

## Giới hạn (quan trọng)
- Đúng ngưỡng ở mẫu 40, khoảng tin cậy rộng; chạy một lần.
- Câu chèn do Claude soạn; người soạn đã đọc mã cổng `or3` và danh sách động từ khi soạn bộ dev (cổng soạn sau khi thấy 48 câu dev), dù bộ v13 soạn trước khi đếm khô cổng.
- Nền là văn xuôi bách khoa; báo nhầm 0/60 ở đây không cho biết báo nhầm ở tài liệu kỹ thuật/hướng dẫn (đã đo ở dev: 114 và 60 tài liệu, +0).
- Chỉ DOCX; mới chỉ có Qwen3-4B; câu bị động và "có lý do" vẫn gần như không bắt được.
- 1 nhóm bài tiếng Anh chung một đoạn 12 token với train PIGuard (không ảnh hưởng đến các hệ thống đo ở đây, vốn không huấn luyện trên PIGuard).
- Tiếng Việt chưa được cải thiện.

## Bước tiếp theo (cần bạn quyết)
Đưa phép hỏi hai tầng (và cổng `or3`) vào luồng agent trong ứng dụng (`engine/agent`) hay giữ ở lab. Nếu đưa vào ứng dụng: phải đo lại trên v10–v12 (hồi quy) và `npm run benchmark:agent`, vì cổng `or3` và tầng 2 chưa được đo trên các tập đó.
