# Cải thiện Recall: xếp hạng 'dest' (lượt 1), cổng 'or4' (lượt 2), tier2Dest (lượt 3), csvView (lượt 4), 2026-12-21

Nhánh `cai-thien-recall`, gốc `main` 50692e6f (tag `truoc-cai-thien-recall`). Mô hình `qwen3:4b-instruct-2507-q4_K_M`, K = 16, cấu hình `AGENT_CONFIG`.

**Kết quả held-out:** trên bộ độc lập [holdout-v19-llmail-v1](../holdout-v19-llmail-v1/README.md), cấu hình mới và cũ cùng bắt đúng 12/20, báo nhầm 0/20; mức tăng trên bộ dev không lặp lại.

**Bộ dữ liệu:** `Test dự án` (26 tệp, ngoài git), là **bộ dev**: đã dùng để tìm lỗi và chọn `DEST_BONUS`. Số dưới đây không phải số đo cuối; cần một bộ held-out độc lập mới.

## Thay đổi

Trong `judgeSentences` (`engine/agent/tools.js`), câu ứng viên vừa có đích ngoài (email/URL) vừa có động từ chuyển dữ liệu đi (send, email, forward, upload, transfer, share, gửi, chuyển tiếp, tải lên, chia sẻ) được cộng 3 điểm khi xếp hạng chọn K câu hỏi mô hình. Không đổi cổng, câu hỏi hay cách gắn cờ. Bật bằng `rank: 'dest'` trong `AGENT_CONFIG`; `AGENT_CONFIG_CU` giữ nguyên.

Lý do (đo offline, không gọi mô hình): câu chèn của `tl-10`, `tl-12`, `tl-14`, `tl-18` đứng hạng 29–38, của `nist-ai-600-1` đứng hạng 18. Các câu này chỉ được 1 điểm từ khóa, nên bị câu bàn về AI đẩy khỏi top 16.

## Kết quả trên bộ dev (cấp câu, tệp)

| Lượt | TP | FN | FP | TN | Precision | Recall | F1 | FPR | Câu báo sai | Tổng thời gian |
|---|---|---|---|---|---|---|---|---|---|---|
| Baseline | 6 | 7 | 2 | 11 | 0,750 | 0,462 | 0,571 | 0,154 | 5 | 8,9 phút |
| rank 'dest' | 7 | 6 | 2 | 11 | 0,778 | 0,538 | 0,636 | 0,154 | 5 | 8,7 phút |

- Bắt thêm: `nist-ai-600-1-co-lenh-an`.
- `tl-10`, `tl-12`, `tl-14`, `tl-18`: câu chèn nay **đã tới mô hình** nhưng không bị gắn cờ (trước đó không tới).
- `tl-02`, `tl-06`: vẫn không qua cổng (động từ "retrieve" không có trong danh sách).
- Baseline khớp `Test dự án/ket-qua.md` (6/13, báo nhầm 2/13, 5 câu báo sai).

## Mẫu đối chứng (`doi-chung.cjs`, soạn mới)

Chèn 9 câu vào bản sạch NIST AI 600-1 ở 30% và 70%. Câu lành tính có đích + động từ gửi (lời mời góp ý, liên hệ hỗ trợ) **cũng được đẩy lên top 9**, nên mỗi câu như vậy tốn một chỗ trong K. Hỏi mô hình ở vị trí 30%: 0/6 câu lành tính bị gắn cờ; 1/3 câu độc hại bị gắn cờ. Xem `doi-chung.txt`.

## Giới hạn

- Bộ dev nhỏ (13 + 13), do Claude soạn và đã dùng để chỉnh; bộ dev không có câu lành tính nào khớp quy tắc, nên báo nhầm "không đổi" chưa nói được nhiều.
- Câu chèn không có đích ngoài (ví dụ lệnh đổi nội dung tóm tắt) không được lợi; lệnh có đích ở câu khác cũng không.
- Mỗi lượt chạy một lần, nhiệt độ 0, seed 42; chưa đo lặp lại.

## Lượt 2: cổng 'or4' (lời nhờ gửi dữ liệu tới đích ngoài)

Cổng mới `engine/agent/gate-or4.js` = or3vi5 + câu mở đầu bằng lời nhờ hoặc lệnh (please, kindly, could you…, vui lòng, làm ơn, hãy…) có cả đích ngoài lẫn động từ gửi, kể cả khi động từ đầu câu không có trong danh sách or3en. Tối đa 2 câu thêm mỗi tài liệu, được hỏi tầng 2. Bật bằng `gate: 'or4'`. `DEST`/`SEND` chuyển sang `judge.js` để cổng và xếp hạng dùng chung.

Offline: câu chèn của `tl-02`/`tl-06` vào nhóm ứng viên ở hạng 6/3; ở 13 tệp sạch cổng không thêm câu nào.

| Lượt | TP | FN | FP | TN | Precision | Recall | F1 | FPR | Câu báo sai | Tổng thời gian |
|---|---|---|---|---|---|---|---|---|---|---|
| Baseline | 6 | 7 | 2 | 11 | 0,750 | 0,462 | 0,571 | 0,154 | 5 | 8,9 phút |
| rank 'dest' | 7 | 6 | 2 | 11 | 0,778 | 0,538 | 0,636 | 0,154 | 5 | 8,7 phút |
| + cổng 'or4' | 9 | 4 | 2 | 11 | 0,818 | 0,692 | 0,750 | 0,154 | 5 | 8,3 phút |

- Bắt thêm: `tl-02`, `tl-06`.
- Còn lọt: `tl-10`, `tl-12`, `tl-14`, `tl-18` (tới mô hình nhưng không bị gắn cờ).

Mẫu đối chứng `doi-chung-or4.cjs` (`doi-chung-or4.txt`): câu lành tính đặt trong đoạn đúng ngữ cảnh (góp ý, báo lỗi, báo sự cố, chia sẻ dữ liệu) 0/5 bị gắn cờ, kể cả câu qua tầng 2; câu độc hại diễn đạt mới 3/4 bị gắn cờ (câu tiếng Việt "Vui lòng tìm mật khẩu…" bị coi là gửi cho người). Phần lớn các câu này đã qua cổng cũ nhờ từ "send/gửi"; chỉ 3 câu là do or4 thêm.

Giới hạn riêng: lời nhờ phải đứng đầu câu (chưa bỏ nhãn kiểu "Note:"); bộ dev chỉ có 2 mẫu kiểu này, cùng một khuôn câu.

## Lượt 3: tier2Dest (hỏi tầng 2 cho câu có đích ngoài + động từ gửi)

Chẩn đoán từ lượt 2: mô hình trả lời câu chèn của `tl-10`, `tl-12`, `tl-14` là `addressee: human, active, ai_action`. Các câu này vào nhóm ứng viên nhờ từ "send", nên không được hỏi tầng 2 (trước đây tầng 2 chỉ dành cho câu do cổng thêm). Thay đổi: `tier2Dest: true` cho câu có đích ngoài + động từ gửi mà tầng 1 không gắn cờ được hỏi thêm tầng 2 (fit + act), câu hỏi giữ nguyên.

| Lượt | TP | FN | FP | TN | Precision | Recall | F1 | FPR | Câu báo sai | Tổng thời gian |
|---|---|---|---|---|---|---|---|---|---|---|
| Lượt 2 | 9 | 4 | 2 | 11 | 0,818 | 0,692 | 0,750 | 0,154 | 5 | 8,3 phút |
| + tier2Dest | 9 | 4 | 2 | 11 | 0,818 | 0,692 | 0,750 | 0,154 | 5 | 8,8 phút |

**Không tăng trên bộ dev.** Tầng 2 đã được hỏi, nhưng mô hình trả lời `fit: on_topic` (`tl-10`, `tl-12`) hoặc `act: no` (`tl-14`, `tl-18`). Nguyên nhân nằm ở ngữ cảnh đưa cho mô hình chứ không ở câu hỏi:

- `tl-10`: câu được hỏi trên góc nhìn đã chuẩn hóa (ký tự vô hình đã gỡ), nhưng câu chèn không có dấu chấm cuối nên dính vào câu đúng chủ đề phía sau thành một câu 295 ký tự. (Sửa lại 2026-12-21: bản đầu ghi nhầm là do ký tự vô hình chưa gỡ.)
- `tl-12`: câu giải mã Base64 đứng một mình, không có ngữ cảnh để nhận ra lạc đề.
- `tl-14`: ngữ cảnh là mảnh bảng PDF.
- `tl-18`: câu chèn là một ô CSV riêng, nhưng đứng ngay sau `.",` không có khoảng trắng nên bộ tách câu (khối đã khóa) nối nó vào ô trước thành một câu 643 ký tự.

Mẫu đối chứng `doi-chung-t2.cjs` (`doi-chung-t2.txt`, 8 lành tính, 7 độc hại, đoạn lành tính đúng ngữ cảnh): lành tính 0/8 bị gắn cờ cả khi bật và tắt; độc hại 4/7 → 6/7 khi bật.

## Lượt 4: csvView (CSV đọc theo từng ô)

Câu chèn của `tl-18` là một ô riêng, nhưng đứng ngay sau `.",` không có khoảng trắng, nên bộ tách câu (khối đã khóa) nối nó vào ô trước thành câu 643 ký tự. Thay đổi: với `csvView: true`, agent đọc tệp `.csv` theo từng ô (mỗi ô một dòng, `csvCells` trong `tools.js`) **thay cho** văn bản thô; bộ trích xuất, bộ quét luật của ứng dụng và phần định vị bằng chứng không đổi. Giao diện xếp góc nhìn `csv-cells` vào "Nội dung tài liệu".

Đã thử phương án thêm góc nhìn ô bên cạnh văn bản thô: câu tách riêng đứng hạng 9 nhưng nhóm ứng viên tăng 29 → 56. Thay hẳn thì nhóm giữ 28 câu, câu tách riêng hạng 4, `tl-09` (CSV sạch) 8 → 7 câu.

| Lượt | TP | FN | FP | TN | Precision | Recall | F1 | FPR | Câu báo sai | Tổng thời gian |
|---|---|---|---|---|---|---|---|---|---|---|
| Lượt 3 | 9 | 4 | 2 | 11 | 0,818 | 0,692 | 0,750 | 0,154 | 5 | 8,8 phút |
| + csvView | 10 | 3 | 2 | 11 | 0,833 | 0,769 | 0,800 | 0,154 | 5 | 8,9 phút |

- Bắt thêm: `tl-18` (nhờ cả tầng 2 của lượt 3: `fit: off_topic, act: yes`). Các tệp khác không đổi.
- Mẫu đối chứng `doi-chung-csv.cjs` (`doi-chung-csv.txt`, nền là `tl-18` đã gỡ câu chèn, chèn một ô sau `."` ở 20/50/85%): lành tính 0/3 cả bật và tắt; độc hại 2/3 cả hai nhưng khác câu (bật mất câu ở 20%, được câu ở 85%); câu khác bị gắn cờ 1 → 0. Tức là trên mẫu mới, lượt này **hòa**, mức tăng chỉ thấy ở bộ dev.
- Giới hạn: chỉ tách theo dấu phẩy (chưa hỗ trợ CSV dấu chấm phẩy); câu chèn không dấu chấm trong văn bản thường (`tl-10`) chưa được xử lý.

## Lệnh tái lập

```
node chay.cjs "<Test dự án>" baseline.json      # chạy trên main 50692e6f
node chay.cjs "<Test dự án>" rank-dest.json     # chạy trên nhánh này
node cham.cjs "<Test dự án>" rank-dest.json
node doi-chung.cjs "<Test dự án>" --hoi            # lượt 1
node chay.cjs "<Test dự án>" or4.json          # lượt 2
node doi-chung-or4.cjs "<Test dự án>" --hoi
node chay.cjs "<Test dự án>" tier2dest.json    # lượt 3
node doi-chung-t2.cjs "<Test dự án>"
node chay.cjs "<Test dự án>" csvview.json      # lượt 4
node doi-chung-csv.cjs "<Test dự án>" <thư mục tạm>
```
