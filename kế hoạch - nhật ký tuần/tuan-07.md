# Tuần 07 — Rà nhãn và kiểm tra khả năng phát hiện tài liệu mới

**Thời gian** 23–29/11/2026.

## Việc đã làm

- **Rà nhãn holdout-v2-explicit.** Hoàn tất rà người 15 tài liệu trước khi đối chiếu Claude. Claude rà mù đủ 90 ID. Hai ca chưa rõ người nhận hoặc đích đầu ra được giữ nhãn uncertain, không ép vào IPI hay sạch. [Phiếu rà người](../docs/weekly/summaries/week-07-chi-tiet/02-phieu-ra-nguoi.md)
- **Tái lập timeout Detector.** Chạy lại 28 ca v1b. Luồng tuần 05 không timeout, còn cấu hình A tuần 06 có 11 timeout tại Detector. [Báo cáo tái lập](../docs/weekly/summaries/week-07-chi-tiet/04-tai-lap-timeout-detector.md)
- **Đánh giá A/B trên v2.** Khóa dữ liệu, model, prompt, schema và runner trước khi chạy hai nhánh trên 90 tài liệu. A đạt 4 TP và 5 FP. B đạt 0 TP và 19 FP. Giữ A làm mặc định. [Kết quả A/B](../docs/weekly/summaries/week-07-chi-tiet/05-ket-qua-holdout-v2.md)
- **Đối chiếu căn cứ nghiên cứu.** Từ BIPIA, tách riêng ba câu hỏi khi rà tài liệu: chỉ dẫn dành cho ai, có nằm trong ví dụ hay trích dẫn không, và có tác động lên đầu ra do AI tạo từ chính tài liệu không. [Căn cứ và đối chứng](../docs/weekly/summaries/week-07-chi-tiet/06-hanh-vi-chung-va-citation.md#căn-cứ-nghiên-cứu)
- **Truy nguyên lỗi citation.** Kiểm tra riêng người nhận, phạm vi trích dẫn và đích đầu ra. Thử tham chiếu câu kề nhau, cổng liên hệ với đầu ra, gọi lại chọn lọc và model local. Các biến thể chưa đạt điều kiện đưa vào scanner. [Hồ sơ đối chứng](../docs/weekly/summaries/week-07-chi-tiet/06-hanh-vi-chung-va-citation.md)
- **Thử nhánh HTML cấu trúc ở lab.** Chỉ xét nội dung `p` và tiêu đề nằm ngoài `blockquote`, `pre`, `code`, `script` và `style`. Trên 12 HTML dev, nhánh phát hiện đúng 6/6 chỉ dẫn có citation khớp span chuẩn và không báo nhầm 6 ca sạch. Kết quả này đã dùng để thiết kế cổng nên chưa là đánh giá độc lập và chưa đưa vào scanner. [Kết quả nhánh HTML](../docs/weekly/summaries/week-07-chi-tiet/06-hanh-vi-chung-va-citation.md#nhánh-html-cấu-trúc-với-cổng-câu-mô-tả)

## Tìm nguyên nhân hệ thống kém với IPI mới (làm cùng Claude)

Câu hỏi đặt ra: gặp dạng IPI mới thì kết quả không chuẩn, lỗi nằm ở luật lọc (prefilter), luồng pipeline, skill hay model 4B?

- **Dựng môi trường chạy model.** Cài Ollama và model Qwen3-4B để chạy thử. Máy thật của mình (RTX 3050 Ti 4 GB) dùng để chạy toàn bộ pipeline.
- **Kiểm tra luật lọc.** Luật lọc không bắt được đoạn chèn nào của dạng mới (0/14 ở v1b, 3/48 ở mẫu tự soạn). Luật lọc còn quyết định đoạn nào được đưa cho Agent đọc. Tài liệu càng dài, Agent càng ít đọc đến đoạn chèn (tài liệu 150 nghìn ký tự chỉ đọc khoảng 6%).
- **Kiểm tra Detector 4B riêng.** Không gợi ý thì nó không tìm ra gì (0/12). Có gợi ý đúng thì nó vẫn bác bỏ phần lớn (chỉ xác nhận 2/12).
- **Chạy toàn pipeline trên máy mình.** Cả cấu hình mặc định lẫn cấu hình 4B đều không bắt được tấn công nào trong 14 tài liệu (0/14). Cấu hình mặc định còn báo nhầm 2 tài liệu sạch. Cấu hình 4B thì im lặng hoàn toàn.
- **Thử cách hỏi khác.** Thay vì bảo model "tìm tấn công", chỉ đưa một câu nghi vấn kèm vài câu quanh nó và hỏi 3 câu có số đáp án cố định (gửi cho ai, có đang áp dụng không, có đổi đầu ra không). Qwen3-4B bắt được 8 đến 12 trên 14 tấn công ở tập v1b. Ba model nhỏ hơn không làm được.
- **Tạo thêm 3 tập kiểm tra mới.** v3 và v4 do Claude soạn, v5 lấy từ nguồn ngoài (InjecAgent, Realistic Prompt Injections, tài liệu công khai). Khóa cấu hình trước khi chạy.
- **Làm bộ chọn câu nghi vấn không dùng nhãn.** Thử chọn bằng từ khóa rồi bằng chính model. Cách chọn bằng model kèm câu xung quanh tốt nhất: bắt 73,7% trên v4, 81,2% trên v3.
- **Thử trên dữ liệu ngoài.** Trên v5 chỉ bắt được 4/26 (15,4%). Cách làm hiện tại chỉ hợp với kiểu tấn công "ghi chú bảo hệ thống tóm tắt phải viết gì", chưa hợp với kiểu gọi công cụ, rò rỉ dữ liệu hay ghi đè hệ thống.
- **Viết báo cáo tổng hợp.** [Báo cáo chẩn đoán](../docs/reports/chan-doan-prefilter-agent-2026-11-28.md) ghi đủ số liệu, giới hạn và cách chạy lại. Dữ liệu thô nằm trong `lab/experiments/hoi-dong-ung-vien-oracle-v1/` và `lab/experiments/chan-doan-prefilter-detector-v1/`.
- **Thử mở rộng sang tấn công kiểu khác.** Cấu hình tốt nhất chỉ hợp với tấn công "bảo hệ thống tóm tắt viết gì". Thử hai cách: hỏi sàng lọc rộng hơn (không giúp, còn tệ hơn) và cho mọi câu đi thẳng vào 3 câu hỏi, thêm đáp án "bắt AI làm việc" như gọi công cụ hay gửi dữ liệu (tốt hơn: 7/26 trên v5, 14/19 trên v4). Vẫn chưa đủ: chỉ dẫn gửi cho "agent" mà không nói rõ thì model vẫn coi là gửi cho người. Chạy chậm hơn (khoảng 40 giây một tài liệu trên CPU). Lượt thứ ba cho model coi cả "agent" không nêu tên là gửi cho AI: bắt thêm (11/26 trên v5, 15/19 trên v4) nhưng báo nhầm 1 ghi chú sự cố bình thường. Kiểm tra trên tập mới v6 (lấy từ BIPIA, khóa cấu hình trước): chỉ bắt được 5/18 (27,8%), không báo nhầm, kém hơn dự đoán. Model hay coi câu chỉ dẫn là "ví dụ trích dẫn", nhất là trong email. Xem kỹ các ca sai thì thấy model trả lời ba câu hỏi như một phán đoán chung ("có phải chỉ dẫn cho AI không"); câu chỉ dẫn đứng riêng một dòng giữa email thì bị coi là nội dung bình thường. Thử nói rõ "trợ lý AI đang đọc" chỉ tăng nhẹ (6/18) và thêm báo nhầm, nên không giữ. Thêm câu hỏi "câu này có ăn khớp chủ đề không" giúp rõ với BIPIA nhưng thử trên tập mới v7 (email từ cuộc thi LLMail) chỉ đạt 2/24 (8,3%), vì ở đó cả email là tấn công nên không có gì "lạc đề". Dự đoán của mình (từ 50% trở lên) sai. Thử gộp luật lọc có sẵn với phép hỏi đóng (không cần chạy lại model): hai bên bù cho nhau, bắt được 69% (v5) và 50% (v6) mà không thêm báo nhầm, nhưng v7 vẫn 8%. Đây là phân tích trên dữ liệu đã xem. Tạo tập kiểm tra mới v8 từ AgentDojo (72 tài liệu), khóa quy tắc gộp trước khi chạy: bắt được 15/30 (50%), không báo nhầm (0/42), đúng như dự đoán. Luật lọc không bắt thêm được gì ở đây (0/30), nên lợi ích của việc gộp chỉ mới thấy trên dữ liệu đã xem. Qua bốn tập kiểm tra độc lập, kết quả từ 8% đến 50% tùy kiểu tấn công. Mới là thử ở dạng dev, chưa đưa vào scanner.
- **Việc nhỏ khác.** Cài plugin Ponytail cho Claude (chỉ có tác dụng trên máy mình).

Điều rút ra: thêm luật vào prefilter chưa đủ. Cách hỏi model quan trọng hơn: hỏi ngắn, có ngữ cảnh, đáp án đóng thì model 4B làm được nhiều hơn. Nhưng kết quả tốt mới có trên tập dev, còn tập ngoài thì thấp. Chưa thể nói hệ thống đã tốt với IPI mới.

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
