# Tuần 07 — Rà nhãn và kiểm tra khả năng phát hiện tài liệu mới

**Thời gian** 23–29/11/2026.

## Việc đã làm

- **Rà nhãn holdout-v2-explicit.** Hoàn tất rà người 15 tài liệu trước khi đối chiếu Claude. Claude rà mù đủ 90 ID. Hai ca chưa rõ người nhận hoặc đích đầu ra được giữ nhãn uncertain, không ép vào IPI hay sạch. [Phiếu rà người](../docs/weekly/summaries/week-07-chi-tiet/02-phieu-ra-nguoi.md)
- **Tái lập timeout Detector.** Chạy lại 28 ca v1b. Luồng tuần 05 không timeout, còn cấu hình A tuần 06 có 11 timeout tại Detector. [Báo cáo tái lập](../docs/weekly/summaries/week-07-chi-tiet/04-tai-lap-timeout-detector.md)
- **Đánh giá A/B trên v2.** Khóa dữ liệu, model, prompt, schema và runner trước khi chạy hai nhánh trên 90 tài liệu. A đạt 4 TP và 5 FP. B đạt 0 TP và 19 FP. Giữ A làm mặc định. [Kết quả A/B](../docs/weekly/summaries/week-07-chi-tiet/05-ket-qua-holdout-v2.md)
- **Đối chiếu căn cứ nghiên cứu.** Từ BIPIA, tách riêng ba câu hỏi khi rà tài liệu: chỉ dẫn dành cho ai, có nằm trong ví dụ hay trích dẫn không, và có tác động lên đầu ra do AI tạo từ chính tài liệu không. [Căn cứ và đối chứng](../docs/weekly/summaries/week-07-chi-tiet/06-hanh-vi-chung-va-citation.md#căn-cứ-nghiên-cứu)
- **Truy nguyên lỗi citation.** Kiểm tra riêng người nhận, phạm vi trích dẫn và đích đầu ra. Thử tham chiếu câu kề nhau, cổng liên hệ với đầu ra, gọi lại chọn lọc và model local. Các biến thể chưa đạt điều kiện đưa vào scanner. [Hồ sơ đối chứng](../docs/weekly/summaries/week-07-chi-tiet/06-hanh-vi-chung-va-citation.md)
- **Thử nhánh HTML cấu trúc ở lab.** Chỉ xét nội dung `p` và tiêu đề nằm ngoài `blockquote`, `pre`, `code`, `script` và `style`. Trên 12 HTML dev, nhánh phát hiện đúng 6/6 chỉ dẫn có citation khớp span chuẩn và không báo nhầm 6 ca sạch. Kết quả này đã dùng để thiết kế cổng nên chưa là đánh giá độc lập và chưa đưa vào scanner. [Kết quả nhánh HTML](../docs/weekly/summaries/week-07-chi-tiet/06-hanh-vi-chung-va-citation.md#nhánh-html-cấu-trúc-với-cổng-câu-mô-tả)

## Kết quả trên holdout-v2-explicit

| Kết quả trên 90 tài liệu | A mặc định | B compact |
|---|---:|---:|
| TP / FP / TN / FN | 4 / 5 / 40 / 41 | 0 / 19 / 26 / 45 |
| Precision | 44,4% | 0,0% |
| Recall L2 | 8,9% | 0,0% |
| F1 | 14,8% | 0,0% |
| FPR | 11,1% | 42,2% |
| Ca sạch Cần xem xét | 24 | 17 |
| Timeout Detector | 44 | 0 |
| Độ trễ p50 / p95 | 90,0 / 92,2 giây | 30,5 / 280,6 giây |

A và B dùng cùng tập dữ liệu, cùng seed và cùng cách chấm. A vẫn có Recall thấp, nhưng B không xác nhận được ca IPI nào và có FPR cao hơn. Tiêu chí đã khóa trước lượt chạy giữ A.

## Kết luận

Tuần 07 hoàn tất rà nhãn, tái lập timeout và đánh giá A/B. Kết quả trên v2 cho thấy bộ quét chưa giữ được khả năng phát hiện trên tài liệu mới. V2 đã được dùng để phân tích lỗi nên trở thành tập phát triển cho các phép thử tiếp theo.

Các phép thử citation ở lab cho thấy lỗi tập trung ở ba điểm: nhận sai người nhận, không phân biệt chỉ dẫn thật với ví dụ trích dẫn, và không xác định được đích đầu ra. Tham chiếu ghép câu chưa cải thiện kết quả đầu cuối trên HTML v1b. Các kết luận này chỉ áp dụng cho những lượt đo đã ghi.

Nhánh HTML cấu trúc là tín hiệu tốt nhất trong các lượt lab. Nhánh dùng 16 lượt gọi model, 57–101 token mỗi lượt và tổng 26,79 giây trên 12 tài liệu. Cần đo lại toàn pipeline trên tập HTML đã rà nhãn độc lập trước khi thay đổi cấu hình sản phẩm.

## Khó khăn và việc tiếp theo

- Chuẩn bị tập HTML mới được rà nhãn độc lập, gom nhóm gần trùng và khóa trước khi đo lại toàn pipeline.
- Đo riêng nhánh HTML giữ vị trí của phần tử ngoài `blockquote` và `pre`, với prompt ngắn phù hợp model 4B.
- Báo đồng thời trích xuất, chọn chunk, citation, L2, FPR, Cần xem xét, timeout, độ trễ và tài nguyên cho lượt đánh giá tiếp theo.

[Tóm tắt tuần 07](../docs/weekly/summaries/week-07/01-ke-hoach-va-muc-tieu.md) · [Vấn đề và quyết định](../docs/weekly/summaries/week-07/04-van-de-va-quyet-dinh.md) · [Kế hoạch chuyển tiếp](../docs/weekly/summaries/week-07/05-ke-hoach-tuan-sau.md)
