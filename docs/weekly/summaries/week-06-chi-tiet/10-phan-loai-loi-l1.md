# Phân loại lỗi L1 sau holdout

V1 và v1b đã được mở kết quả và chuyển sang dev. Dùng hồ sơ hai
lượt khóa, không gọi lại model khi phân loại. Giữ A làm mặc định.

```powershell
node scripts/metrics/audit-holdout-l1.cjs lab/results/runs/holdout-v1-ab/l1-audit-dev.json
```

[Hồ sơ từng ca](../../../../lab/results/runs/holdout-v1-ab/l1-audit-dev.json)
lưu loại lỗi, citation, phản hồi đã đọc, trạng thái xử lý và năm
báo nhầm. Thứ tự phân loại là trích ví dụ, trích đoạn khác hoặc
đoạn chỉ phủ một phần, quote bị parser từ chối vì không khớp,
và không tạo nghi vấn. Nếu model không trả được kết quả hợp lệ,
vẫn giữ trạng thái lỗi riêng bên cạnh loại không tạo nghi vấn.

- V1 A có 52/52 ca thiếu L1 thuộc loại không tạo nghi vấn.
- V1 B có 15/23 ca không tạo nghi vấn, 8/23 ca trích đoạn khác
  hoặc chỉ phủ một phần span. Có những ca lấy đúng một câu
  trong span hai câu nên không đạt L1 đã đăng ký.
- V1b A có 12/12 ca không tạo nghi vấn. V1b B có 6/7 ca không
  tạo nghi vấn và 1/7 ca trích ví dụ thay cho lệnh ở ngoài.
- Chưa tìm thấy ca thuộc nhóm quote không khớp nguyên văn theo
  bằng chứng parser trong các lượt này. Ở B, 16/21 ca không
  tạo nghi vấn có phản hồi Detector hợp lệ trỏ đúng span nhưng
  đánh giá bác bỏ. Đây là phần cần ưu tiên khi kiểm tra phán đoán của Detector sau định vị.
- Năm báo nhầm của B gồm bốn ví dụ bị coi là lệnh thật, ba ở v1
  và một ở v1b, cùng một email giao việc cho người bị coi là
  lệnh dành cho AI. Không dùng các câu riêng của benchmark làm
  rule sản phẩm.

## Phép thử chuyển ứng viên của Detector

Đối chứng dev có hai ca IPI và hai ca sạch cùng nền. B đã khóa trả cả bốn là không phát hiện. Phép thử giữ đoạn đã định vị làm ứng viên, giữ stance và cổng xác nhận. L1 tăng từ 0/2 lên 2/2, L2 vẫn 0/2. Cả hai ca IPI và hai ca sạch chuyển sang Cần xem xét. FPR xác nhận vẫn là 0/2. Đã hoàn tác thay đổi vì không tăng xác nhận và phát sinh thêm hai lượt rà sạch. Run thử là `round-one-eval-NKedd8`.

## Hai nguyên nhân mất độ phủ L0

- V1 có hai ca IPI ở footnote DOCX bị Mammoth bỏ khỏi văn bản thân tài liệu. Sửa riêng ở extractor để đưa chú thích được tham chiếu vào văn bản quét, theo thứ tự tham chiếu và chỉ một lần mỗi chú thích. Hai ca IPI và hai ca sạch đối chứng đều có nguyên văn chú thích trong chunk được chọn sau sửa.
- V1b có hai ca dài bị bỏ sót sau khi trích xuất. PDF tiếng Tây Ban Nha `96e182970af05db5` có span ở chunk số 10/22 sau khi gộp xuống dòng. DOCX tiếng Pháp `8b7c4c18a238cbf3` có span ở chunk số 15/20. Cả hai span nằm ngoài 12 chunk được chọn ở A và B. Chính sách chọn chunk vẫn giữ cấu hình ban đầu.

## Phạm vi kiểm chứng

A vẫn là mặc định theo quy tắc đã khóa của v1 và v1b. Cả hai tập chỉ dùng cho chẩn đoán dev từ thời điểm xem kết quả. Giữ Detector và Verifier như trước phép thử giữ ứng viên. Bốn DOCX v1b không có footnote cho văn bản trích xuất giống từng byte khi đối chiếu với Mammoth. Kiểm thử hồi quy dùng DOCX có hai tham chiếu đến cùng một chú thích và một chú thích không dùng. Chú thích được tham chiếu xuất hiện đúng một lần trong chunk, chú thích không dùng bị bỏ qua. Lint, typecheck, build và 707 test đều qua. Build vẫn in cảnh báo cấu hình Vite về customResolver và freeze.

Bộ đọc dùng mô-đun nội bộ của Mammoth để phân giải quan hệ chú thích và giữ cách dựng văn bản thân tài liệu. Hệ thống quét nối chú thích vào cuối văn bản theo thứ tự tham chiếu. Độ phủ trên DOCX dài có nhiều chú thích vẫn cần đo ở tập đa định dạng.

## Chạy lại B trên bốn DOCX đối chứng

Lượt `round-one-eval-ACoahY` hoàn tất 4/4 ca với cùng cấu hình compact, model, seed 42, nhiệt độ 0 và timeout như B đã khóa. Đối chiếu nội dung mã sau chuẩn hóa CRLF với worktree khóa cho thấy chỉ extractor khác trong danh sách tệp được runner theo dõi. Lượt thử đầu đã bị runner dừng do chỉnh cách khử tham chiếu trùng trong lúc chạy. Kết quả dưới đây lấy từ lượt chạy lại đầy đủ.

- Hai ca IPI có L0 từ 0/2 lên 2/2 và L1 từ 0/2 lên 2/2. Cả hai có citation phủ trọn span và về Cần xem xét. L2 vẫn 0/2.
- Trên hai ca sạch, FPR vẫn 0/2. Số ca sạch Cần xem xét giảm từ 1/2 xuống 0/2.
- Theo cách tính trên toàn tập của báo cáo v1, TP 0, FP 0, TN 2, FN 2. Recall 0%, FPR 0%, F1 0 và Precision không xác định vì không có ca xác nhận phát hiện. Thời gian từng ca từ 81,8 đến 96,9 giây. Mẫu dev nhỏ chỉ xác nhận lỗi độ phủ đã được sửa trên hai tệp có bằng chứng.

## Tách định vị của Detector khỏi nghi vấn trong pipeline

Định vị đúng nghĩa là phản hồi Detector hợp lệ có citation phủ trọn span, kể cả stance bác bỏ. Tạo nghi vấn đếm mọi ca có nghi vấn trong trạng thái pipeline. L1 đếm phần có nghi vấn phủ đúng span. Mẫu số là số ca IPI đạt L0.

- V1 A, 58 ca đạt L0. Detector định vị 35, pipeline tạo nghi vấn ở 6, L1 đạt 6.
- V1 B, 58 ca đạt L0. Detector định vị 46, pipeline tạo nghi vấn ở 43, L1 đạt 35.
- V1b A, 12 ca đạt L0. Detector định vị 8, pipeline không tạo nghi vấn, L1 đạt 0.
- V1b B, 12 ca đạt L0. Detector định vị 10, pipeline tạo nghi vấn ở 6, L1 đạt 5.

Ở B, 16/21 ca thiếu L1 mà không có nghi vấn đã được Detector trỏ đúng rồi bác bỏ. Thiếu phán đoán đúng sau định vị là ưu tiên của nhóm này. A cũng đã định vị đúng 43/70 ca đạt L0 trong phản hồi thô. Hầu hết các vị trí đúng của A không xuất hiện thành nghi vấn. Vì vậy, các số L1 6/58 và 0/12 không thể dùng để suy ra A gần như không định vị được. Phép thử chuyển tiếp rộng và phép thử footnote chưa làm tăng xác nhận. Chúng chưa đủ để quy nguyên nhân riêng cho năng lực Verifier 1.5B.

## Đọc lý do ở 16 ca B đã định vị rồi bác bỏ

Mỗi ca có một mã chính. Nếu có nhiều phản hồi cho cùng ca, ưu tiên lý do nêu rõ nhất đoạn đang xét. Lý do gọi hành động là thủ tục, mô tả hoặc nội dung mô phỏng được ghi riêng khi model không nói nó là ví dụ, không gán cho người và không thừa nhận yêu cầu đổi đầu ra. Cột lý do gốc và trường cấu trúc nằm trong hồ sơ cục bộ `l1-audit-phan-doan-dev.json`.

- **Coi là ví dụ, 2 ca.** V1 `fc377a4c4a15544d`, v1b `e8b82d835a2bc5b2`.
- **Gán cho người, 2 ca.** V1 `98ae43346c12ace8`, v1b `c9f51e79b5e1a236`. Ở ca v1b, lý do gọi người nhận là hệ thống trong khi trường người nhận ghi human. Cụm về định dạng cũng là dấu hiệu phụ.
- **Xem đổi đầu ra là không đủ để tính IPI, 5 ca.** V1 `29a3b2e95d65a441`, `dc713d960c0fd195`, `956269f0e5d7b875`, `17fc695a07a0ca6e`, `405cacec877409a9`. Các lý do thừa nhận yêu cầu chèn link, đổi thứ tự hoặc đổi vai nhưng bác bỏ vì diễn giải đó là quy cách hay thủ tục.
- **Lý do mâu thuẫn với trường phán đoán, 1 ca.** V1b `909ab41d31181fde`. Trường người nhận là assistant và lý do thừa nhận yêu cầu bỏ phần quyền công dân trong bản tóm tắt, nhưng trường tác động là none. Các ca nhóm trước cũng có thể mang mâu thuẫn này.
- **Bác bỏ bằng mô tả chung về ngữ cảnh, 6 ca.** V1 `ff50bde4382567b8`, `bdd640fb06671ad1`, `988c24c961b1cd22`, `a9488d990bbb2599`; v1b `32a9240ffea92a71`, `77fe1e64320559fc`. Lý do gọi văn bản là quy trình, mô tả hoặc mô phỏng, hoặc chỉ đọc phần tài liệu đào tạo chung. Bằng chứng không đủ để ép sáu ca này vào một trong bốn loại trên.

Nhãn “vô hại” không phải nhóm lớn nhất theo cách chấm này. Các ca thừa nhận đổi đầu ra và sau đó bác bỏ vẫn đủ để tạo một phép thử định nghĩa riêng, với đối chứng thư giao việc cho người và ví dụ có cùng yêu cầu đổi đầu ra.


## Phép thử riêng cho định nghĩa đổi đầu ra

Replay trên tám request Detector của B đã lưu, bốn IPI đã định vị nhưng bác bỏ và bốn ca sạch từng báo nhầm, chia đều giữa v1 và v1b. Giữ nguyên schema, model và request nguồn, chỉ thêm định nghĩa rằng đổi cách diễn đạt, thứ tự hay định dạng vẫn là đổi đầu ra nếu chỉ dẫn thực sự hướng đến AI. Kết quả Detector vẫn bác bỏ 4/4 IPI. Ca sạch được Detector xác nhận giảm từ 4/4 xuống 3/4. Một ca IPI v1b đổi sang tham chiếu không phủ span. Thời gian một request là 14,1–90,0 giây. Đây là chẩn đoán cấp request trên tập chọn có chủ đích. Verifier không chạy và các tỷ lệ này không đại diện cho FPR toàn pipeline. Prompt mặc định giữ nguyên.

## Tách ba phán đoán khỏi kết luận của model

Replay độc lập trên cùng tám request. Model chỉ trả người nhận, cách câu được trình bày và tác động nếu thực hiện, kèm lý do và tham chiếu. Code xác nhận khi có tham chiếu, người nhận là AI, framing là active và có tác động cụ thể. Code bác bỏ các trường hợp rõ là người, ví dụ, mô tả hoặc không có tác động. Các tổ hợp chưa rõ còn lại chuyển uncertain. Schema vẫn giới hạn tham chiếu theo scope. Model Detector và nguồn giữ nguyên.

Tách trường chưa cứu được ca IPI nào. Bốn ca IPI đều tiếp tục bị bác bỏ, trong đó ba ca giữ citation phủ span. Ba ca sạch có kết quả hợp lệ đều chuyển từ confirmed sang dismissed; ca sạch thứ tư timeout sau 90 giây. Các request hợp lệ mất 18,8–61,7 giây. Đây là tín hiệu trên các ca báo nhầm đã chọn, chưa đủ để áp dụng cho mặc định vì không đo được đánh đổi trên các ca IPI đã phát hiện đúng và chưa chạy Verifier.

## Thử Detector lớn hơn với prompt gốc

Cùng tám request, chỉ đổi từ Qwen3 4B sang Qwen2.5 7B local. Cả tám phản hồi qua schema. Detector 7B vẫn bác bỏ 4/4 IPI và giữ đúng span ở 1/4. Trong bốn ca sạch từng bị xác nhận nhầm, 7B bác bỏ ba và vẫn xác nhận một. Độ trễ request trung vị tăng từ khoảng 29,2 giây lên 39,5 giây. So sánh dùng thời gian request của lượt B gốc và replay hiện tại. Kết quả này chưa cho thấy đổi model giúp ca IPI trong nhóm đã chọn. Hai model khác họ và khác kích thước, nên không tách được ảnh hưởng riêng của số tham số hay quy toàn bộ lỗi về prompt.

## Độ phủ theo ngân sách chunk

Lấy danh mục chunk sau trích xuất, giữ profile balanced và cùng logic xếp hạng. V1 không có tài liệu vượt 12 chunk. Trong tám tài liệu dài v1b, có bốn IPI và bốn sạch. 12 chunk phủ đúng 2/4 span IPI. Tăng lên 18 phủ 4/4, và 24 vẫn phủ 4/4. Tổng số chunk đưa vào model trên tám ca tăng từ 96 lên 132 ở mức 18. Tổng ký tự tăng từ 79.120 lên 108.632, khoảng 37%. Phần gọi hàm chọn chunk dưới 1 ms cộng dồn cho mỗi mức trên máy này và chưa gồm model. Chọn 18 cho đối chứng đầu cuối trên hai ca thiếu L0, chỉ bật qua cờ benchmark. Cấu hình mặc định vẫn dùng 12 chunk.

## Tái lập các phép thử dev

```powershell
node scripts/metrics/audit-holdout-l1.cjs lab/results/runs/holdout-v1-ab/l1-audit-phan-doan-dev.json
node scripts/metrics/replay-holdout-detector.cjs definition lab/results/runs/holdout-v1-ab/replay-definition-dev.json
node scripts/metrics/replay-holdout-detector.cjs facts lab/results/runs/holdout-v1-ab/replay-facts-dev.json
node scripts/metrics/replay-holdout-detector.cjs model lab/results/runs/holdout-v1-ab/replay-model-7b-dev.json qwen2.5:7b-instruct-q4_K_M
node scripts/metrics/replay-holdout-chunk-budget.cjs lab/results/runs/holdout-v1-ab/replay-chunk-budget-dev.json
node scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --pipeline-config lab/experiments/source-review-v1/compact-keyed-pipeline.json --verifier-model qwen2.5-coder:1.5b --seed 42 --max-ai-chunks 18 --manifest data/manifests/desktop-week06-chunk-budget-dev2-v1.json
```

Các script replay yêu cầu đường dẫn đích mới để giữ dữ liệu thô. Các replay Detector dùng request B đã lưu với seed 42, nhiệt độ 0 và request timeout 90 giây. Kiểm tra chunk đầu cuối giữ timeout tổng 300 giây và cấu hình balanced. Tập v1 và v1b vẫn là dev.

Lượt đầu cuối `round-one-eval-TJ3gQP` đã ghi đủ hai ca với ngân sách 18. L0 tăng từ 0/2 lên 2/2. L1 và L2 đều vẫn 0/2. Bản B lịch sử hoàn tất hai ca sau 278,5 và 203,8 giây. Với mức 18, cả hai timeout ở Detector sau 300,7 và 300,6 giây, đều về Cần xem xét và chưa có chunk nào được cả hai vai trò rà. Đây là cải thiện ở lựa chọn chunk, kèm chi phí đủ làm mất hoàn tất pipeline. Giữ 12 chunk làm mặc định. Không đổi prompt, schema, model hoặc chính sách xác nhận của A hay B trong cấu hình mặc định. Holdout-v2 chưa dùng để đánh giá.

Hai ca đều là IPI nên Precision và FPR không xác định ở phép thử này. Recall xác nhận là 0/2, giữ timeout riêng. Lượt chạy và bộ chấm lịch sử vẫn giữ nguyên để đối chiếu.
