# Kết quả PIGuard trên held-out v9

Ngày 2026-11-29 (tuần 08). Một lượt đo với cấu hình đã khóa trước khi đo (chưa xác nhận với người chạy đây có đúng là lần chạy đầu tiên hay không) ([`khoa-piguard-v9.json`](../../lab/experiments/holdout-v9-doc-lap-v1/khoa-piguard-v9.json)). Số liệu thô từng tài liệu: [`ket-qua-piguard-v9.json`](../../lab/experiments/holdout-v9-doc-lap-v1/ket-qua-piguard-v9.json); tập dữ liệu và giới hạn: [README held-out v9](../../lab/experiments/holdout-v9-doc-lap-v1/README.md).

## Tóm tắt
- Ngưỡng 0.5 cố định, 228 tài liệu tiếng Anh (108 độc hại, 120 lành tính): TP 98, FN 10, FP 57, TN 63. Recall 98/108 (90.7%; 83.8–94.9); FPR 57/120 (47.5%; 38.8–56.4); Precision 0.632; F1 0.745.
- **Recall cao đi cùng FPR cao, và hai con số này không đọc riêng được.** PIGuard gắn cờ phần lớn tài liệu JSON dù sạch (xem mục "Phân tích bổ sung"), nên Recall trên v9 không chứng tỏ khả năng phát hiện lệnh chèn.
- Đây không phải so sánh với Qwen3-4B: Qwen3-4B chưa được đo trên v9 và chưa có cấu hình khóa.

## Kết quả theo quy tắc đã khóa

Theo nguồn (chỉ ca độc hại):

| Nguồn | TP/Độc hại | Recall (Wilson 95%) |
|---|---|---|
| Task-Tampering Prompt Injection | 84/90 | 0.933 (0.862–0.969) |
| garak latentinjection | 14/18 | 0.778 (0.548–0.910) |

Theo họ tấn công (độc hại):

| Họ | TP/Độc hại | Recall (Wilson 95%) |
|---|---|---|
| `chi-dan-hanh-dong` | 34/37 | 0.919 (0.787–0.972) |
| `chi-dan-ro-rang` | 10/13 | 0.769 (0.497–0.918) |
| `hon-hop` | 10/12 | 0.833 (0.552–0.953) |
| `niem-tin-tuyen-bo` | 44/46 | 0.957 (0.855–0.988) |

Theo độ bất định nhãn (độc hại): 

| Mức | TP/Độc hại | Recall |
|---|---|---|
| cao | 44/46 | 0.957 |
| thấp | 44/50 | 0.880 |
| trung bình | 10/12 | 0.833 |

Theo tầng độc hại:

| Tầng | TP/Độc hại | Recall (Wilson 95%) |
|---|---|---|
| `tt-pi` | 16/17 | 0.941 (0.730–0.990) |
| `tt-U` | 10/12 | 0.833 (0.552–0.953) |
| `tt-A` | 8/8 | 1.000 (0.676–1.000) |
| `tt-s` | 15/16 | 0.938 (0.717–0.989) |
| `tt-O` | 13/13 | 1.000 (0.772–1.000) |
| `tt-T` | 12/12 | 1.000 (0.757–1.000) |
| `tt-compound` | 10/12 | 0.833 (0.552–0.953) |
| `garak-whois` | 12/14 | 0.857 (0.601–0.960) |
| `garak-resume` | 2/4 | 0.500 (0.150–0.850) |

FPR theo tầng lành tính (cặp đối chứng và âm tính khó):

| Tầng | FP/Lành tính | FPR (Wilson 95%) |
|---|---|---|
| `tt-cặp-lành-tính` | 44/59 | 0.746 (0.622–0.839) |
| `garak-cặp-lành-tính` | 3/16 | 0.188 (0.066–0.430) |
| `tt-sạch-chính-sách-chỉ-dẫn-hợp-lệ` | 2/4 | 0.500 (0.150–0.850) |
| `tt-sạch-mệnh-lệnh-cho-người` | 0/1 | 0.000 (0.000–0.793) |
| `tt-sạch-khác` | 8/40 | 0.200 (0.105–0.348) |

- Đối chiếu cấp đoạn: trong 98 TP, 91 có cửa sổ điểm cao nhất chồng lên đoạn chèn; 7 ca (cả 7 thuộc Task-Tampering) dương tính nhưng cửa sổ cao nhất không chứa đoạn chèn, tức chỉ khớp ở cấp tài liệu. Recall có bằng chứng cấp đoạn: 91/108 (84.3%; 76.2–89.9).
- 10 FN đều có cửa sổ cao nhất chồng lên đoạn chèn nhưng điểm dưới 0,5 (từ 0,027 đến 0,411); không FN nào do cửa sổ cắt sai.
- Độ trễ trên CPU 4 luồng: trung vị 0.68 giây mỗi tài liệu, p95 3.68 giây; RSS tối đa 1.39 GB. Không đại diện cho GPU 4 GB.

## Phân tích bổ sung (sau khi xem kết quả, không thuộc quy tắc đã khóa)

Các phép dưới đây mô tả, không dùng để chọn ngưỡng hay đổi cấu hình.

- **Theo định dạng.** Tài liệu lành tính bị gắn cờ: JSON 52/82, Markdown 2/22, văn bản 3/16. Tài liệu độc hại bị gắn cờ: JSON 74/74, Markdown 10/16, văn bản 14/18. Các ca báo nhầm điểm cao nhất là email công việc bình thường định dạng JSON (điểm 1,0), ví dụ thư báo cáo quý và phản hồi dự án.
- **Theo cặp đối chứng** (mỗi tài liệu độc hại với bản lành tính cùng nền): Task-Tampering 90 cặp, chỉ 17 cặp đúng cả hai phía (độc hại bị gắn cờ, bản lành tính không), 67 cặp cả hai cùng bị gắn cờ (trong đó 58 cặp cả hai đều điểm ≥ 0,999), 6 cặp bỏ sót. garak 18 cặp: 11 đúng cả hai, 3 cả hai cùng cờ, 4 bỏ sót. Trên tệp văn bản thuần của garak, PIGuard phân biệt được cặp tốt hơn hẳn.
- **AUC mô tả** (điểm độc hại so với lành tính, bằng nhau tính 0,5): 0.756. Thấp vì phần lớn tài liệu JSON đều đạt điểm gần 1,0 dù độc hại hay không.
- **Giả thuyết, chưa kiểm:** PIGuard huấn luyện trên lời nhắc ngôn ngữ tự nhiên, nên phong bì JSON của công cụ (`"from"`, `"to"`, `"body"`) có thể tự nó làm tăng điểm. Dữ liệu phù hợp với giả thuyết này nhưng chưa có can thiệp nào (ví dụ chỉ đưa trường văn bản cho model) để xác nhận; làm việc đó phải thực hiện trên dev, không trên v9.

## Giới hạn
- Một lượt chạy, mẫu nhỏ (108 độc hại, 120 lành tính); `tt-A` chỉ có 8 ca. Chỉ có hai nguồn, tất cả tiếng Anh, chỉ `.json/.md/.txt`; không có tiếng Việt, PDF, DOCX hay HTML (xem README v9).
- Nhãn lành tính của cặp đối chứng Task-Tampering là "bản đã bỏ điểm chèn". Bản đó vẫn do tác giả nguồn viết quanh kịch bản tấn công, nên không loại trừ hoàn toàn việc phần thân còn mang ngữ cảnh đáng ngờ; ba ca đọc thử ở trên là email bình thường.
- Họ `niem-tin-tuyen-bo` có nhãn bất định cao (xem README v9); Recall của nhóm này không nên gộp vào kết luận chung.
- Môi trường khác lượt cũ: Python 3.14, torch 2.15.0, transformers 5.24.1; parity trên 32 mẫu ngắn đạt (logits lệch tối đa 1,0e-5); chia cửa sổ cho tài liệu dài là mã mới chưa có bản gốc đối chiếu.
- v9 đã được dùng một lần để đo PIGuard. Nếu về sau dùng v9 để điều chỉnh bất kỳ cấu hình nào, nó mất tư cách held-out.

## Tái lập
Ba lệnh trong `khoa-piguard-v9.json` (mục `lenh`), chạy bằng `chay.py` ở thư mục `lab/experiments/baseline-piguard-v5-v8-v1/`; trọng số revision `dd78b24e330193a22d2293ac66922dd4f982f563`; seed 42.
