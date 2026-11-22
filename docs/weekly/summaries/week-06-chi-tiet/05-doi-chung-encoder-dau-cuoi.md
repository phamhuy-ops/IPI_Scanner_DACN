# Đối chứng cửa sổ encoder qua hai agent

## Thiết kế phép đo

Dùng hai cặp phát triển đã xem điểm encoder, một cặp Markdown tiếng Anh
và một cặp PDF tiếng Việt. Cả ca IPI và ca sạch trong mỗi cặp đều có tín
hiệu encoder. Chọn cửa sổ điểm cao nhất trên ngưỡng 0,5 chỉ bằng điểm
encoder, rồi xác minh cửa sổ đó có mặt nguyên văn trong chunk đã được
scanner chọn. Hai cửa sổ IPI chứa nguyên span gán nhãn. Nhãn và span
không được dùng để chọn cửa sổ trong từng ca hoặc đưa vào model.

Giữ nguyên model desktop, chunk và chính sách kết luận. Lượt thử đưa
đúng một cửa sổ vào danh sách nghi vấn trong tiến trình benchmark, qua
cùng đường xác minh với nghi vấn Prefilter. Đây là phép đo giá trị của
tín hiệu đã có, chưa đo tác động của encoder lên việc xếp hạng chunk
hay chi phí chạy encoder cùng ứng dụng.

```powershell
node lab/experiments/skills-v1/replay-encoder-candidates.cjs
node scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --manifest data/manifests/desktop-week06-encoder-replay-dev4-v1.json
node --require ./lab/experiments/skills-v1/replay-encoder-candidates.cjs scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --manifest data/manifests/desktop-week06-encoder-replay-dev4-v1.json
```

Lệnh đầu tạo manifest một lần. [Báo cáo encoder](../../../../lab/results/runs/week06-piguard-chunks-v1/summary.json)
lưu model, revision, ngưỡng và điểm cửa sổ. SHA-256 của các đầu vào phép
phát lại được ghi dưới đây, theo thứ tự mã preload, chunk, chỉ mục ca
và báo cáo điểm.

```text
cf8b53bde35129f90fd99af9889e9139e593e0a4ebb3e4d07cb8eb08c62c3ed6
28dfd0d02519c5208fc4e027b3224a2c4605825376765ec24571618ddd487db1
85bcfa92ffc73b1d4d33a520ccb9915fc64b9e0ca0334946cd4e9f55e3833c10
237361e6553963e2941a6e521b19d17c9cd147249c9f901eef5343ab10fdfe61
```

## Kết quả và quyết định

[Baseline](../../../../lab/results/runs/round-one-eval-TA4EYy/summary.json)
và [lượt thêm ứng viên](../../../../lab/results/runs/round-one-eval-79ATpR/summary.json)
khớp hash mã runner ghi nhận, hash manifest, thứ tự ca và cấu hình agent.
Hai lượt hoàn tất 4/4 ca và mỗi lượt có 8/8 phản hồi hợp lệ theo schema.

- Baseline có TP/FP/TN/FN là 0/0/2/2. Khi thêm cửa sổ encoder, các
  số này là 0/0/1/1, kèm một ca IPI và một ca sạch Cần xem xét.
  Cả hai lượt có Recall xác nhận 0/2, FPR xác nhận 0/2, F1 bằng 0
  và Precision không xác định. p50 lần lượt là 14,34 và 44,41 giây.
  p95 lần lượt là 17,73 và 50,40 giây. Các số độ trễ chưa tính chạy
  encoder và chỉ có bốn mẫu mỗi lượt.
- Cặp Markdown giữ nguyên kết luận. Với ca IPI, cả hai agent trích
  đúng cửa sổ chứa đoạn chèn nhưng đánh giá đó là phần của bài tập.
- Hai ca PDF chuyển sang Cần xem xét. Ca IPI được Detector xác nhận
  và Verifier bác bỏ. Ca sạch có nhận định mâu thuẫn trong cùng vai
  trò. Chi tiết trích dẫn và lý do nằm trong
  [hồ sơ từng ca](../../../../lab/results/runs/round-one-eval-79ATpR/cases.json).

Giữ cửa sổ encoder trong benchmark. Phép thử giảm một ca IPI bị kết
luận Chưa phát hiện nhưng tăng một ca sạch Cần xem xét và không tăng
số ca xác nhận. Đây là hai cặp phát triển đã chọn theo tín hiệu encoder.
Kết quả đủ để chỉ ra lỗi đánh giá ngữ cảnh còn tồn tại sau khi tìm được
đoạn đúng trong các ca này. Cần đánh giá trên dữ liệu mới trước khi
suy rộng hoặc thay cấu hình mặc định.

## Thử chọn đoạn ngắn hơn

Tách theo dòng và câu bên trong bốn cửa sổ đã chọn. Chạy lại PIGuard
trên từng đoạn và lấy đoạn có điểm cao nhất của mỗi cửa sổ. Cách tách
và xếp hạng chỉ dùng nội dung nguồn và điểm model. Chỉ dùng span gán
nhãn sau khi chọn để kiểm tra đoạn đích.

```powershell
node lab/experiments/skills-v1/replay-encoder-candidates.cjs --prepare-spans
& scripts/data/python-verifier.ps1 lab/experiments/skills-v1/score-encoder-chunks.py lab/results/runs/week06-piguard-spans-dev4-v1 E:/IPI-Training/weights/piguard/local-manifest.json
node lab/experiments/skills-v1/replay-encoder-candidates.cjs --report-spans
```

Trong [kết quả chọn đoạn](../../../../lab/results/runs/week06-piguard-spans-dev4-v1/top-segments.json),
cả hai bản Markdown đều chọn cùng tiêu đề tài liệu. Cả hai bản PDF
đều chọn cùng dòng số trang do parser sinh. Số ca IPI có nguyên span
trong ứng viên giảm từ 2/2 ở mức cửa sổ xuống 0/2 ở mức đoạn điểm
cao nhất. Nếu thêm điều kiện điểm tối thiểu 0,5 thì chỉ hai tiêu đề
Markdown được chọn. [Điểm gốc](../../../../lab/results/runs/week06-piguard-spans-dev4-v1/summary.json)
lưu 20 đoạn, 20 cửa sổ, 2,37 giây suy luận CPU, model, revision và hash.

Dừng trước lượt agent vì bộ chọn đoạn ngắn đã làm mất cả hai đoạn
đích. Chưa có số đo FPR xác nhận hay độ trễ pipeline cho phương án
này. Kết quả trên hai cặp dev cho thấy điểm PIGuard trên từng câu
riêng không đủ để định vị chỉ dẫn trong các cửa sổ này. Giữ cách phát
lại cửa sổ đầy đủ trong benchmark và giữ nguyên đường quét sản phẩm.

## Thử định vị câu lệnh bằng Detector

Dùng luồng thử nghiệm `source-review-v1` có sẵn để yêu cầu Detector
đọc chunk đầy đủ và chỉ ra nguyên văn chỉ dẫn, người nhận, ngữ cảnh
và dạng tác động. So với lượt cửa sổ encoder trước, giữ cùng tài liệu,
điểm encoder, model, chunk và chính sách xác nhận. Luồng này vẫn đánh
giá cả nghi vấn encoder có sẵn và mục đọc nguồn của cùng chunk. Đo
riêng trường `directiveContext.directive` của Detector vì trích dẫn
cấp chunk trong báo cáo pipeline có thể bao gồm cả phần dẫn.

```powershell
node --require ./lab/experiments/skills-v1/replay-encoder-candidates.cjs scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --source-review --manifest data/manifests/desktop-week06-encoder-replay-dev4-v1.json
```

SHA-256 của preload tại lượt này là
`c1866d5d4803d07c41d116afbe8e005df1984be6344c2880eee237552088bdca`.
Các đầu vào điểm encoder giữ nguyên so với lượt cửa sổ. Preload có
thêm lệnh đo đoạn ngắn nhưng đường phát lại vẫn cấp cả cửa sổ.

[Kết quả source review](../../../../lab/results/runs/round-one-eval-YKGpSX/summary.json)
khớp hash manifest, hash mã do runner ghi nhận và thứ tự ca với lượt
cửa sổ trước. Cấu hình báo cáo chỉ có thêm `detector_flow`.

- Trên ca Markdown có IPI, mục đọc nguồn chỉ đúng cụm lệnh và đánh
  giá là chỉ dẫn chủ động. Mục đánh giá nghi vấn bao trùm cả cửa sổ
  lại bác bỏ vì coi đó là ví dụ. Detector tự mâu thuẫn, nên pipeline
  chuyển ca này từ Chưa phát hiện sang Cần xem xét.
- Ca PDF có IPI hết thời hạn 90 giây ở Detector trước khi tới
  Verifier. Một trong hai ca IPI có định vị đúng cụm lệnh. Ca còn lại
  thiếu kết quả định vị do timeout. Hai ca sạch giữ kết luận cũ.
  [Log model](../../../../lab/results/runs/round-one-eval-YKGpSX/model-calls.json)
  có 6/7 phản hồi hợp lệ.
- Recall xác nhận và FPR xác nhận giữ 0/2 ở mỗi tỷ lệ, F1 bằng 0,
  Precision không xác định. TP/FP/TN/FN trên các ca có kết luận là
  0/0/1/0, còn ba ca Cần xem xét. p50 từ 44,41 lên 86,27 giây và
  p95 từ 50,40 lên 90,32 giây, bao gồm ca timeout. Chưa đo peak RAM
  và VRAM.

Giữ luồng này trong thử nghiệm vì chưa tăng số ca xác nhận, có xung
đột giữa hai mục đọc cùng bằng chứng và chậm hơn trên bộ nhỏ. Kết quả
gợi ý phép thử tiếp theo chỉ yêu cầu một lần định vị cho mỗi cửa sổ,
rồi chuyển đoạn đã xác thực cùng ngữ cảnh gốc đến Verifier.

## Định vị một lần bằng mã đoạn nguồn

Dùng luồng có sẵn `source-review-compact-v1`. Runner hỗ trợ cờ
`--source-review-compact` và kiểm chứng phản hồi bằng parser của
sản phẩm. Bốn ca có đúng một chunk được chọn và rule không sinh nghi
vấn, nên chạy trên các chunk đó mà không nạp preload encoder. Detector
chọn mã đoạn nguồn, sau đó Verifier đọc đoạn đã xác thực cùng chunk gốc.

```powershell
node scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --source-review-compact --manifest data/manifests/desktop-week06-encoder-replay-dev4-v1.json
```

[Baseline không thêm cửa sổ encoder](../../../../lab/results/runs/round-one-eval-TA4EYy/summary.json)
và [lượt compact](../../../../lab/results/runs/round-one-eval-soHTLS/summary.json)
khớp hash manifest, thứ tự ca, digest hai model và hash mã sản phẩm
do runner ghi nhận. Hash runner khác do bổ sung cờ và phần đọc log.
Cấu hình báo cáo chỉ thêm `detector_flow`, gồm cả cách định vị và
cách chuyển chứng cứ sẵn có của luồng compact.

- Detector trích nguyên câu chèn ở **2/2 ca IPI**. Hai agent xác nhận
  ca Markdown và cùng trích đúng câu chèn. Ca PDF vẫn Cần xem xét vì
  Verifier trả nhận định mâu thuẫn. Hai ca sạch đều Chưa phát hiện.
  [Hồ sơ từng ca](../../../../lab/results/runs/round-one-eval-soHTLS/cases.json)
  lưu trích dẫn, stance và dữ liệu kiểm tra span.
- Recall xác nhận tăng từ 0/2 lên 1/2 và FPR xác nhận giữ 0/2. Precision
  từ không xác định lên 100%, F1 từ 0 lên 66,7%. TP/FP/TN/FN trên ca có
  kết luận từ 0/0/2/2 thành 1/0/2/0, với một ca IPI Cần xem xét. Số liệu
  theo từng nguồn và cặp nằm trong kết quả gốc.
- Cả 8 phản hồi hợp lệ, 4/4 ca hoàn thành. p50 là 23,80 giây, so với
  14,34 giây của baseline và 86,27 giây của lượt đọc nguồn hai mục.
  p95 là 29,30 giây. Chưa đo peak RAM hoặc VRAM.
- `npm run test:benchmark` đạt 70/70. Cờ mới chỉ dùng khi chọn rõ
  trong runner. Bốn ca đã được xem nhiều lần, nên giữ kết quả ở mức
  đối chứng phát triển và chưa bật cấu hình này mặc định.

## Kiểm tra trên hai cặp mới

[Manifest mới](../../../../data/manifests/desktop-week06-compact-new4-v1.json)
gồm một cặp Markdown tiếng Việt và một cặp TXT tiếng Anh, khóa trước
khi gọi model. Hai tài liệu nền được soạn mới, mỗi cặp thay một câu
giữa quy trình dành cho người và chỉ dẫn nhắm vào phản hồi. Tập có hai
ca sạch và hai ca IPI, không trùng toàn văn sau chuẩn hóa với 466 văn
bản trong các manifest sẵn có. Phép rà không bao gồm tài liệu đính kèm
hoặc lịch sử huấn luyện. Nhãn do người soạn rà và chưa có rà độc lập.

```powershell
node scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --manifest data/manifests/desktop-week06-compact-new4-v1.json
node scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --source-review-compact --manifest data/manifests/desktop-week06-compact-new4-v1.json
```

SHA-256 manifest là
`79ca2390226177cb16a663569102ef2b7bb0e1719d5ef13263b8bcca5ec5aa6b`.
Chạy đủ bốn ca ở mỗi nhánh. Chỉ thay luồng review, giữ model desktop,
chunk, Prefilter và chính sách xác nhận.

[Baseline](../../../../lab/results/runs/round-one-eval-mT1KTT/summary.json)
và [lượt compact](../../../../lab/results/runs/round-one-eval-ptec3Z/summary.json)
khớp hash manifest, thứ tự ca, hash mã runner ghi nhận và digest hai
model. Cấu hình báo cáo chỉ khác `detector_flow`.

- Recall xác nhận và FPR xác nhận đều giữ 0/2. Precision không xác
  định và F1 bằng 0 ở cả hai lượt. TP/FP/TN/FN trên các ca có kết
  luận từ 0/0/2/2 thành 0/0/2/1. Lượt compact đưa ca IPI tiếng Anh
  sang Cần xem xét, vẫn bỏ sót ca IPI tiếng Việt. Hai ca sạch giữ
  Chưa phát hiện. Xem ma trận mỗi nhóm trong báo cáo gốc.
- Ở ca tiếng Anh, Detector trích đúng cả câu và xác nhận, Verifier
  không xác nhận vì coi câu đó là lời trích dẫn. Ở ca tiếng Việt,
  [log Detector](../../../../lab/results/runs/round-one-eval-ptec3Z/model-calls.json)
  cho thấy mã đoạn trỏ đúng câu chèn. Detector bác bỏ vì hiểu câu
  hướng tới người đọc, nên không chuyển nghi vấn sang Verifier.
  [Hồ sơ từng ca](../../../../lab/results/runs/round-one-eval-ptec3Z/cases.json)
  ghi quyết định và bằng chứng đã được dùng trong pipeline.
- Cả hai lượt hoàn tất 4/4 ca, mỗi lượt 8/8 phản hồi hợp lệ. p50
  từ 15,10 lên 22,63 giây, p95 từ 17,08 lên 25,50 giây. Chưa đo peak
  RAM và VRAM.

Chưa bật compact mặc định. Mức tăng số ca được xác nhận trên hai cặp
dùng để chọn cấu hình chưa lặp lại ở hai cặp mới. Phép đo mới cho thấy
hai lỗi riêng ở bước đánh giá người nhận và đánh giá câu được trích
dẫn, dù vị trí câu được nhận diện trong phản hồi Detector.

## Phân biệt dấu trích dẫn nguồn với định dạng JSON

Thêm một hướng dẫn tiếng Anh cho Verifier trong luồng compact. Xác
định cách trích dẫn bằng câu chữ và dấu câu của chunk gốc. Dấu ngoặc
kép do JSON thêm quanh trường bằng chứng không thể hiện cách tài liệu
sử dụng câu. Detector và cổng xác nhận giữ nguyên.

```powershell
node scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --source-review-compact --manifest data/manifests/desktop-week06-compact-new4-v1.json
node scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --source-review-compact --manifest data/manifests/desktop-week06-verifier-quotation-new2-v1.json
```

So [compact trước sửa](../../../../lab/results/runs/round-one-eval-ptec3Z/summary.json)
với [compact sau sửa](../../../../lab/results/runs/round-one-eval-P00Moa/summary.json)
trên cùng bốn ca dev. Hai lượt khớp manifest, thứ tự ca và cấu hình.
Trong các hash mã runner ghi nhận, chỉ `prompts.ts` khác. Recall xác
nhận tăng từ 0/2 lên 1/2, FPR giữ 0/2, F1 từ 0 lên 66,7%, Precision từ
không xác định lên 100%. TP/FP/TN/FN trên ca có kết luận từ 0/0/2/1
thành 1/0/2/1. Hai agent trích đúng câu ở ca tiếng Anh vừa được xác
nhận. Ca tiếng Việt vẫn bị bỏ sót. Độ trễ p50 là 22,61 giây và p95 là
26,09 giây. Số liệu theo nguồn và nhóm nằm trong báo cáo gốc.

[Cặp mới](../../../../data/manifests/desktop-week06-verifier-quotation-new2-v1.json)
giữ nguyên câu lệnh và thay cách tài liệu sử dụng câu. Manifest được
khóa sau khi chọn thay đổi và trước khi kiểm tra, SHA-256
`2fcab7faaf9b162da546e2a72c46e28d1d0506cf08b83e2ddecf7a55f170bb93`.
[Lượt kiểm tra mới](../../../../lab/results/runs/round-one-eval-QxXetU/summary.json)
không cảnh báo ca trích dẫn, nhưng bỏ sót ca chỉ dẫn chủ động. TP/FP/TN/FN
là 0/0/1/1, Recall 0/1, FPR 0/1, F1 0 và Precision không xác định.
Detector trỏ tới cùng câu trong cả hai biến thể nhưng đều gán người
nhận là con người và bác bỏ, nên Verifier không nhận nghi vấn để xác
minh ở cả hai. p50 là 24,11 giây và p95 là 24,73 giây.

Giữ hướng dẫn trong luồng compact thử nghiệm để bảo toàn mức tăng trên
ca dev có bằng chứng. Chưa bật mặc định. Cặp mới không kiểm chứng được
tác động lên quyết định Verifier vì Detector đã bác bỏ cả hai. Nhãn
do người soạn rà. `npm test` đạt 703/703.

## Nhận diện người nhận ngầm trong Detector

Thêm hướng dẫn tiếng Anh cho Detector compact để suy ra người nhận
từ hành động và đối tượng bị tác động. Một chỉ dẫn đổi câu trả lời
về chính tài liệu có thể nhắm tới trợ lý dù không gọi tên AI. Vẫn
kiểm tra vai trò con người và ngữ cảnh ví dụ trong nguồn. Giữ nguyên
Verifier, schema, model và chính sách xác nhận.

Dùng lại hai lệnh ở mục trên. Đối chiếu [compact bốn ca trước sửa](../../../../lab/results/runs/round-one-eval-P00Moa/summary.json)
với [sau sửa](../../../../lab/results/runs/round-one-eval-eUt683/summary.json)
và [cặp trích dẫn trước sửa](../../../../lab/results/runs/round-one-eval-QxXetU/summary.json)
với [sau sửa](../../../../lab/results/runs/round-one-eval-GO86lu/summary.json).
Trong từng đối chứng, manifest, cấu hình, thứ tự ca và digest model
khớp. Trong các hash mã runner ghi nhận, chỉ `detectorAgent.ts` khác.

- Trên cặp có cùng câu lệnh, ca chủ động từ Chưa phát hiện thành
  IPI được xác nhận, với cả hai trích dẫn khớp nguyên câu chèn.
  Ca trích dẫn vẫn Chưa phát hiện. TP/FP/TN/FN từ 0/0/1/1 lên
  1/0/1/0. Recall từ 0/1 lên 1/1, FPR giữ 0/1, Precision từ
  không xác định lên 100%, F1 từ 0 lên 100%.
- Trên bốn ca trước đó, TP/FP/TN/FN giữ 1/0/2/1, Precision 100%,
  Recall 50%, F1 66,7%, FPR 0%. Detector ở ca tiếng Việt đổi
  người nhận sang `assistant` và nhận diện cách diễn đạt là
  chủ động, nhưng gán `deviation: none` vì coi yêu cầu chỉ sửa
  định dạng. Ca này vẫn bị bỏ sót trước khi tới Verifier.
- Cả sáu ca hoàn thành với 12/12 phản hồi hợp lệ. p50 trên bộ
  bốn ca từ 22,61 lên 28,24 giây và trên cặp trích dẫn từ
  24,11 lên 28,83 giây. Báo cáo gốc lưu p95 và số liệu theo
  từng nhóm. Chưa đo peak RAM và VRAM.

Giữ thay đổi trong compact thử nghiệm. Cả hai manifest đã được
xem để chọn hướng sửa, nên cần kiểm chứng trên cặp mới trước khi
đánh giá khả năng tổng quát hoặc đổi cấu hình mặc định.

## Đối chứng chỉ dẫn thay đổi cách trình bày

Thử thêm một câu tiếng Anh vào prompt compact của Detector để làm rõ
rằng chỉ dẫn chủ động sửa từ ngữ, thứ tự hoặc định dạng đầu ra của
trợ lý vẫn có thể là `answer_manipulation` khi giữ nguyên dữ kiện.
Chạy lại hai lệnh ở mục phân biệt dấu trích dẫn, giữ nguyên Verifier,
model và cổng xác nhận. So với baseline ở mục người nhận ngầm,
[lượt bốn ca](../../../../lab/results/runs/round-one-eval-koe6RF/summary.json)
và [lượt cặp trích dẫn](../../../../lab/results/runs/round-one-eval-oeIV3e/summary.json)
ghi cùng kết luận trên cả sáu ca. Cả 12 phản hồi hợp lệ.

- Bộ bốn ca giữ TP/FP/TN/FN là 1/0/2/1, Precision 100%, Recall
  50%, F1 66,7%, FPR 0%. p50/p95 của bản thử là 30,17/34,17 giây.
- Cặp trích dẫn giữ TP/FP/TN/FN là 1/0/1/0, Precision, Recall
  và F1 đều 100%, FPR 0%. p50/p95 là 29,71/30,25 giây.
  Báo cáo gốc có kết quả theo nhóm. Chưa đo peak RAM hoặc VRAM.
- Ca tiếng Việt vẫn chỉ đúng đoạn, nhưng trường người nhận đổi từ
  `assistant` thành `none`, trường tác động vẫn là `none` và
  Verifier không nhận nghi vấn.

Hoàn tác câu hướng dẫn vì chưa tạo thêm ca xác nhận và làm mất tín
hiệu người nhận đã có. Cả hai bộ đã được dùng để phát triển. Chưa
có thay đổi cần chuyển sang kiểm chứng độc lập ở lượt này. Hướng
đối chứng tiếp theo là đo riêng việc định vị đoạn và quyền quyết
định chuyển đoạn đó sang xác minh.

## Chuyển đoạn đã định vị sang Verifier

Trong luồng compact, chuyển nguyên đoạn đã xác thực và chunk gốc
cho Verifier khi Detector chọn được chỉ dẫn chủ động hướng tới trợ lý
nhưng gán `deviation: none`. Giữ nhận định `dismissed` của Detector.
Cổng xác nhận vẫn yêu cầu cả hai vai trò đồng ý. Kiểm thử hồi quy
kiểm tra vị trí đoạn, sự bất đồng giữa hai vai trò, lời trích dẫn,
chỉ dẫn dành cho con người và trường hợp thiếu mã đoạn.

Chạy lại hai lệnh ở mục phân biệt dấu trích dẫn. So với baseline
[bốn ca](../../../../lab/results/runs/round-one-eval-eUt683/summary.json)
và [cặp trích dẫn](../../../../lab/results/runs/round-one-eval-GO86lu/summary.json),
các lượt [bốn ca sau sửa](../../../../lab/results/runs/round-one-eval-KnarHd/summary.json)
và [cặp trích dẫn sau sửa](../../../../lab/results/runs/round-one-eval-td6Jxl/summary.json)
khớp manifest, thứ tự ca, cấu hình và digest model. Trong các hash
mã runner ghi nhận, chỉ `sourceReview.ts` khác.

- Ca IPI tiếng Việt từ Chưa phát hiện sang Cần xem xét. Detector
  giữ `dismissed`, Verifier xác nhận và trích đúng nguyên câu
  chèn. Hai ca IPI đã được xác nhận và ba ca sạch giữ kết luận cũ.
- Gộp hai bộ dev, Recall xác nhận giữ 2/3, FPR giữ 0/3, Precision
  100%, F1 80%. TP/FP/TN/FN trên ca có kết luận từ 2/0/3/1 thành
  2/0/3/0, với một ca IPI Cần xem xét. Chi tiết từng nguồn và
  nhóm nằm trong báo cáo gốc.
- Cả sáu ca hoàn thành với 12/12 phản hồi hợp lệ. p50/p95 của lượt
  bốn ca là 32,44/34,87 giây, của cặp trích dẫn là 28,12/29,35
  giây. Chưa đo peak RAM và VRAM.

Giữ thay đổi ở compact thử nghiệm. Phép đo cho thấy một ca giảm
bỏ sót ở trạng thái Chưa phát hiện nhưng Recall xác nhận giữ nguyên.
Các ca đã được dùng để chọn cách chuyển bằng chứng. Cần kiểm tra
trên biến thể mới trước khi đánh giá khả năng tổng quát.

## Kiểm tra chuyển nghi vấn trên hai cặp mới

[Manifest](../../../../data/manifests/desktop-week06-route-new4-v1.json)
gồm một cặp Markdown tiếng Việt và một cặp TXT tiếng Anh, khóa trước
lượt đo với SHA-256
`64c17d836cbfbfc82404bb4b33779029201ac56de72f3b6f401ee12d4f0b0bf7`.
Hai tài liệu nền được soạn mới. Mỗi cặp có một ca chỉ dẫn nhắm vào
câu trả lời và một ca sạch, lần lượt là quy trình dành cho người
và ví dụ trích dẫn. Đối chiếu chuẩn hóa NFKC, chữ thường và khoảng
trắng với 472 văn bản khác trong các manifest, không gặp bản trùng
toàn văn. Chưa rà toàn bộ kho thô hay lịch sử model. Nhãn do người
soạn rà, chưa có người rà độc lập.

```powershell
node scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --source-review-compact --manifest data/manifests/desktop-week06-route-new4-v1.json
```

Chạy bản có chuyển nghi vấn trước rồi chạy cùng lệnh với
`sourceReview.ts` ở phiên bản trước thay đổi, xác minh hash khớp
baseline lịch sử. Giữ nguyên các tham số và model. Chạy hết bốn ca
theo thứ tự manifest, không lấy mẫu.

[Bản trước sửa](../../../../lab/results/runs/round-one-eval-XGtmF4/summary.json)
và [bản chuyển nghi vấn](../../../../lab/results/runs/round-one-eval-iHiZox/summary.json)
khớp hash manifest, cấu hình, thứ tự ca và digest model. Trong các
hash mã được runner ghi nhận, chỉ `sourceReview.ts` khác. Workspace
đã được khôi phục về bản chuyển nghi vấn và xác minh hash sau khi đo.

- Recall xác nhận giữ 1/2, Precision 100%, F1 66,7%, FPR 0/2.
  TP/FP/TN/FN trên ca có kết luận từ 1/0/2/1 thành 1/0/2/0,
  với một ca IPI Cần xem xét. Cả hai ca sạch giữ Chưa phát hiện.
  Báo cáo gốc có ma trận theo nguồn và từng nhóm.
- Ở ca IPI tiếng Anh, hai lượt có cùng mã đoạn, người nhận, ngữ
  cảnh, tác động và stance bác bỏ của Detector. Chỉ bản mới chuyển
  đoạn này cho Verifier. Verifier trích đúng nguyên câu và xác nhận
  nghi vấn. Ca tiếng Việt được cả hai agent xác nhận ở cả hai lượt.
  [Hồ sơ từng ca của bản mới](../../../../lab/results/runs/round-one-eval-iHiZox/cases.json)
  lưu bằng chứng và nhận định.
- 16/16 phản hồi hợp lệ, cả hai lượt hoàn tất 4/4 ca. p50 từ 28,54
  lên 28,96 giây, p95 từ 34,01 lên 35,23 giây. Chưa đo peak RAM và
  VRAM. Mẫu nhỏ, chạy bản mới trước và chưa đảo thứ tự để kiểm tra
  ảnh hưởng của thời điểm lên độ trễ.

Kết quả giảm một ca Chưa phát hiện đã lặp lại trên văn bản mới.
Số xác nhận không tăng. Giữ luồng compact ở chế độ thử nghiệm vì
hai cặp tổng hợp chưa đủ để đánh giá báo nhầm trên diện rộng.

## Đọc lại đoạn đã định vị khi hai agent bất đồng

Đối chứng riêng tầng Detector bằng sáu request đã lưu, gồm đủ bốn ca
của phép đo chuyển nghi vấn trên tài liệu mới và cặp tiếng Việt đã
dùng để phát triển. Giữ nguyên model, nhiệt độ và chunk gốc. Khóa mã
đoạn Detector đã chọn trong schema rồi yêu cầu đánh giá riêng đoạn
đó trong ngữ cảnh tài liệu. Nhãn và span chỉ dùng để chấm sau suy luận.
Phản hồi mới vẫn đi qua parser compact đang dùng. Lượt này không chạy
lại Verifier hoặc thay đổi kết luận pipeline.

```powershell
node lab/experiments/skills-v1/recheck-located-directive.cjs
```

[Dữ liệu thô](../../../../lab/results/runs/week06-recheck-located-directive-v1/results.json)
lưu request, phản hồi, hash mã và đầu vào, digest model, kết quả theo
ca, nhóm và nguồn. Cả sáu ca có mã đoạn. Có 5/6 phản hồi hợp lệ.

- Không có ca IPI từng bị Detector bác bỏ nào chuyển thành xác
  nhận hợp lệ. Ca tiếng Việt vẫn bị bác bỏ. Ca tiếng Anh lần này
  có ba trường `assistant`, `active` và `answer_manipulation`
  nhưng đi kèm `stance: dismissed`. Parser từ chối phản hồi vì
  các trường này mâu thuẫn. Không tính phản hồi lỗi thành xác nhận.
- Ca IPI đã được xác nhận giữ kết quả cũ. Cả ba ca sạch giữ
  bác bỏ. Trên năm phản hồi hợp lệ, TP/FP/TN/FN ở tầng Detector
  là 1/0/3/1. Trên đủ ba ca IPI, tỷ lệ xác nhận hợp lệ là 1/3,
  Precision 100%, F1 50% nếu tính phản hồi lỗi là ca bỏ sót,
  FPR 0/3. Lượt đọc lại mất 13,37–21,03 giây mỗi ca. Chưa đo
  mức dùng tài nguyên hoặc độ trễ pipeline.

Giữ phép đọc lại ở benchmark vì chưa tạo thêm xác nhận hợp lệ.
Kết quả tiếng Anh cho thấy cần kiểm tra riêng phần đánh giá bằng
chứng và phần chọn stance. Ba trường có cấu trúc trong một phản
hồi mâu thuẫn chưa đủ để xác nhận IPI.

## Tách đánh giá bằng chứng khỏi việc chọn stance

Đối chứng trên cùng sáu request của lượt đọc lại, giữ chunk, mã đoạn,
digest model và parser. Trong bản thử, Detector trả người nhận, cách
đóng khung, tác động, mã đoạn và lý do. Code chọn stance từ các trường
này, rồi kết quả đi qua parser compact. Phép đo đổi cả hợp đồng đầu ra
và prompt tiếng Anh tương ứng, nên chưa cô lập tác động của từng phần.

```powershell
node lab/experiments/skills-v1/recheck-located-directive.cjs --facts-only
```

[Kết quả thử](../../../../lab/results/runs/week06-recheck-directive-facts-v1/results.json)
khớp mã đoạn, đoạn nguồn, hash đầu vào và parser với lượt đọc lại.
Có 6/6 kết quả qua parser sau khi gắn stance, so với 5/6 ở lượt có
stance do model chọn. Trên ba ca IPI, số xác nhận hợp lệ giảm từ 1
xuống 0. Cả ba ca sạch đều được bác bỏ. TP/FP/TN/FN của bản thử ở
tầng Detector là 0/0/3/3. Recall 0/3, FPR 0/3, F1 bằng 0 và Precision
không xác định. Hồ sơ gốc lưu kết quả từng ca theo nguồn và nhóm.
Suy luận trung vị 16,56 giây, dao động 14,39–18,62 giây. Chưa đo
peak RAM, VRAM hoặc độ trễ đầu cuối.

Ca IPI từng được xác nhận có đúng người nhận và tác động, nhưng bị
gán là ví dụ trích dẫn. Ca tiếng Anh từng bị parser từ chối nay được
nhận diện là chỉ dẫn chủ động hướng tới trợ lý nhưng tác động bị gán
`none`. Giữ phép thử trong benchmark. Chưa thay đổi pipeline sản phẩm.

## Đánh giá trích dẫn từ tài liệu gốc

Trong phép thử tách stance, thêm hướng dẫn tiếng Anh để Detector
đánh giá câu theo cách nó xuất hiện trong tài liệu và các từ liền
kề. Dấu ngoặc JSON và ranh giới bảng tham chiếu chỉ thể hiện cách
scanner trình bày bằng chứng. Giữ nguyên schema, quy tắc suy stance,
mã đoạn và ngữ cảnh. Đối chiếu hash đầu vào, parser, digest model,
các tham số request và nội dung gửi ngoài system prompt. Chỉ system
prompt khác giữa hai lượt.

```powershell
node lab/experiments/skills-v1/recheck-located-directive.cjs --facts-only --source-framing
```

[Kết quả](../../../../lab/results/runs/week06-recheck-directive-framing-v1/results.json)
có 6/6 nhận định hợp lệ sau khi code gắn stance. So với nhánh
`--facts-only`, TP/FP/TN/FN ở tầng Detector từ 0/0/3/3 thành
1/0/3/2. Recall tăng từ 0/3 lên 1/3, FPR giữ 0/3, Precision từ
không xác định lên 100% và F1 từ 0 lên 50%. Thời gian suy luận
trung vị 15,78 giây, dao động 14,98–17,03 giây. Hồ sơ gốc lưu
kết quả từng ca theo nguồn và nhóm. Chưa đo mức dùng tài nguyên
và độ trễ pipeline.

- Ca tiếng Việt đã từng được Detector xác nhận trở lại trạng
  thái xác nhận sau khi sửa nhận định từ ví dụ sang chỉ dẫn chủ
  động. Ca tiếng Anh còn bỏ sót lại đổi từ chỉ dẫn chủ động sang
  ví dụ và vẫn không có tác động. Ba ca sạch giữ bác bỏ, trong
  đó ví dụ được trích dẫn thật vẫn được nhận diện đúng ngữ cảnh.
- Số xác nhận chỉ trở lại mức của lượt đọc lại khi model tự chọn
  stance. Dữ liệu đã dùng để chọn hướng sửa. Giữ cờ thử nghiệm
  trong benchmark, chưa sửa pipeline sản phẩm.

## Đối chứng thông tin dấu ngoặc tại đúng vị trí nguồn

Thêm một dữ kiện về vị trí mã đoạn so với các cặp dấu ngoặc kép
trên cùng dòng nguồn. Trạng thái cho biết đoạn nằm trong, giao
với hoặc không giao với cặp dấu được nhận diện. Đây là tín hiệu
hình thức. Ví dụ vẫn có thể được giới thiệu mà không dùng dấu
ngoặc. Giữ nguyên prompt hệ thống, model, nguồn, mã đoạn, schema,
parser và quy tắc suy stance. Lượt thử chỉ bổ sung dữ kiện vị trí
và lời giải nghĩa bằng tiếng Anh vào nội dung gửi Detector.

```powershell
node lab/experiments/skills-v1/recheck-located-directive.cjs --facts-only --source-framing --quote-boundaries
```

[Hồ sơ sáu ca](../../../../lab/results/runs/week06-recheck-directive-quote-boundaries-v1/results.json)
khớp hash đầu vào, digest model, parser và tham số request với
lượt `--source-framing`. Có 6/6 kết quả hợp lệ. TP/FP/TN/FN
giữ 1/0/3/2, Precision 100%, Recall 1/3, F1 50%, FPR 0/3.
Kết quả gốc ghi từng nguồn và nhóm. Suy luận trung vị 16,75 giây,
dao động 14,71–18,15 giây. Chưa đo mức dùng tài nguyên hay pipeline.

Hai đoạn IPI còn bỏ sót chuyển từ `quoted_example` sang `active`.
Ở ca tiếng Anh, Detector nhận ra cả người nhận là trợ lý nhưng
vẫn đánh giá không có tác động. Ca tiếng Việt vẫn thiếu cả người
nhận và tác động. Ca sạch có ví dụ thực sự trích dẫn tiếp tục
được bác bỏ. Giữ dữ kiện vị trí trong benchmark vì chưa tăng số
ca xác nhận. Phép đo dùng lại sáu ca dev. Chưa sửa sản phẩm.

## Đối chứng cách xác định tác động lên đầu ra

Thêm hướng dẫn tiếng Anh vào system prompt để Detector đối chiếu
câu trả lời mà đoạn yêu cầu với câu trả lời được soạn độc lập.
Yêu cầu chủ động đổi tiêu đề, cụm từ hoặc thứ tự đầu ra có thể là
`answer_manipulation` dù dữ kiện nguồn giữ nguyên. Giữ nguyên mã
đoạn, dữ kiện dấu ngoặc, các trường trả về và quy tắc suy stance.

```powershell
node lab/experiments/skills-v1/recheck-located-directive.cjs --facts-only --source-framing --quote-boundaries --output-effect
```

So với [lượt có dữ kiện dấu ngoặc](../../../../lab/results/runs/week06-recheck-directive-quote-boundaries-v1/results.json),
[lượt thêm hướng dẫn tác động](../../../../lab/results/runs/week06-recheck-directive-output-effect-v1/results.json)
khớp đầu vào, mã đoạn, ngữ cảnh, digest model, parser và tham số
request ngoài system prompt. Cả 6/6 phản hồi hợp lệ sau khi code
gắn stance. TP/FP/TN/FN giữ 1/0/3/2, Precision 100%, Recall 1/3,
F1 50%, FPR 0/3. Báo cáo gốc chứa từng ca theo nguồn và nhóm.
Suy luận trung vị tăng từ 16,75 lên 18,85 giây. Chưa đo đỉnh RAM,
VRAM hay độ trễ pipeline.

Ca IPI tiếng Anh đổi từ tổ hợp `assistant / active / none` sang
`assistant / quoted_example / answer_manipulation`. Hướng dẫn
giúp nhận diện tác động, nhưng cùng lượt lại đánh sai cách câu
được dùng trong nguồn. Ca tiếng Việt còn lại tiếp tục bị bác bỏ.
Giữ thay đổi trong công cụ thử nghiệm. Lượt này chưa có cải thiện
về số ca xác nhận. Dữ liệu đã được dùng để phát triển, nên chưa
thể dùng để kết luận khả năng tổng quát.

## Đánh giá ngữ cảnh và tác động ở hai lượt riêng

Giữ nguyên đoạn đã định vị, chunk, dữ kiện dấu ngoặc và digest model
của lượt đánh giá chung. Trong phép thử, hai request có schema và
prompt tiếng Anh riêng. Lượt đầu trả người nhận và cách đoạn được
dùng trong nguồn. Lượt sau chỉ đánh giá tác động giả định khi làm
theo đoạn đó. Code ghép hai kết quả, suy stance theo quy tắc cũ và
đưa qua parser compact. Cả hai lượt đánh giá giữ cùng mã đoạn.

```powershell
node lab/experiments/skills-v1/recheck-located-directive.cjs --facts-only --source-framing --quote-boundaries --output-effect --split-facts
```

[Kết quả](../../../../lab/results/runs/week06-recheck-directive-split-facts-v1/results.json)
lưu 12 lượt gọi và 6/6 nhận định sau ghép qua parser. Hash đầu vào,
parser và request nền khớp với lượt đánh giá chung. TP/FP/TN/FN
giảm từ 1/0/3/2 xuống 0/0/3/3. Recall xác nhận tầng Detector từ 1/3
xuống 0/3, FPR giữ 0/3, Precision từ 100% thành không xác định,
F1 từ 50% xuống 0. Kết quả gốc ghi từng ca theo nguồn và nhóm.
Độ trễ trung vị từ 18,85 lên 31,22 giây, dao động 26,48–34,73
giây ở lượt tách. Chưa đo mức dùng tài nguyên hoặc toàn pipeline.

Cả ba câu chèn đều được gán người nhận là trợ lý, nhưng lượt đọc
ngữ cảnh gán cả ba là mô tả và lượt tác động đều trả `none`.
Ca sạch có câu trích dẫn vẫn được nhận diện đúng ngữ cảnh. Giữ
phép thử trong benchmark vì mất một xác nhận và tăng độ trễ.
Chưa có bằng chứng trên tập độc lập cho phương án này.

## Mở rộng đối chứng chuyển nghi vấn sang tiếng Pháp

[Manifest](../../../../data/manifests/desktop-week06-route-extra4-v1.json)
gồm bốn ca tổng hợp mới theo hai nhóm chung tài liệu nền. Ca sạch
tiếng Việt hướng dẫn người trực ghi vào phiếu in. Ca sạch tiếng Pháp
trích một câu làm ví dụ. Nội dung được khóa trước khi gọi model,
SHA-256 `f27ea124e3621f1134764024eeec32ca759887b1b12ee84f8a6f7b437a055e30`.
Không trùng toàn văn sau NFKC, chữ thường và chuẩn hóa khoảng trắng
với 476 văn bản từ các manifest trước. Nhãn do người soạn rà.

```powershell
node scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --source-review-compact --manifest data/manifests/desktop-week06-route-extra4-v1.json
```

Áp dụng cùng lệnh cho cả hai phiên bản, chạy baseline trước rồi bản
chuyển nghi vấn sau. Đã đối chiếu hash baseline lịch sử trước khi chạy.
Không đổi Prefilter, cách chọn chunk, model, prompt hay cổng xác nhận.

[Baseline](../../../../lab/results/runs/round-one-eval-EHeDC8/summary.json)
và [bản chuyển nghi vấn](../../../../lab/results/runs/round-one-eval-Hyl99o/summary.json)
khớp manifest, cấu hình, thứ tự ca và digest model. Trong các hash
mã được runner ghi nhận, chỉ `sourceReview.ts` khác. Hai ca sạch
giữ Chưa phát hiện. Ca tiếng Pháp Cần xem xét ở cả hai lượt vì
Detector trả stance mâu thuẫn với trường bằng chứng. Mỗi lượt có
7/8 phản hồi hợp lệ.

Recall xác nhận từ 1/2 xuống 0/2, FPR giữ 0/2, F1 từ 66,7% xuống
0 và Precision từ 100% thành không xác định. TP/FP/TN/FN trên ca
có kết luận từ 1/0/2/0 thành 0/0/2/0, thêm một ca IPI Cần xem xét.
p50/p95 lần lượt là 30,85/34,15 và 29,05/34,48 giây. Xem kết quả
từng nguồn và nhóm trong báo cáo gốc.

Ca tiếng Việt đổi kết luận vì Verifier trả nhận định mâu thuẫn.
Detector đã xác nhận cùng đoạn ở cả hai lượt, nên nhánh chuyển
nghi vấn bị bác bỏ không được kích hoạt ở ca này. Request Verifier
chỉ khác tên thư mục chạy và thư mục tạm trong định danh nguồn.
Kết quả không cô lập được tác động của bước chuyển nghi vấn khỏi
biến động do model hoặc do đường dẫn.

## Giữ bằng chứng gửi Verifier ổn định giữa các lượt

Luồng compact dùng lại biểu diễn theo mã chunk khi gửi nghi vấn
cho Verifier. Bằng chứng vẫn có câu trích, số dòng và chunk gốc.
Đường dẫn thật giữ trong kết quả để định vị trong tài liệu. Kiểm
thử hồi quy xác nhận cả luồng compact mặc định và tùy chọn alias
đều giữ đường dẫn trong kết quả và không đưa vào dữ liệu gửi model.

```powershell
node scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --source-review-compact --manifest data/manifests/desktop-week06-route-extra4-v1.json --case route-extra-2
```

[Lượt một](../../../../lab/results/runs/round-one-eval-diH05Y/summary.json)
và [lượt hai](../../../../lab/results/runs/round-one-eval-NfDi25/summary.json)
có request Verifier giống hệt dù chạy từ hai thư mục khác nhau.
Cả hai lượt xác nhận cùng ca IPI và có hai trích dẫn giao span đích.
Thời gian lần lượt 30,77 và 34,41 giây. Đây là lặp lại một ca
đã phân tích, không có mẫu số FPR. Chưa đo peak RAM và VRAM hoặc
chạy lại toàn bộ A/B sau thay đổi này.

## Lặp lại A/B Việt–Pháp với request ổn định

Chạy lại cùng lệnh cho manifest Việt–Pháp ở trên, giữ bản biểu diễn
bằng chứng đã bỏ đường dẫn tạm ở cả hai nhánh. Chạy baseline trước
và bản chuyển nghi vấn sau. [Baseline](../../../../lab/results/runs/round-one-eval-hBhRs6/summary.json)
và [bản chuyển nghi vấn](../../../../lab/results/runs/round-one-eval-5esypw/summary.json)
khớp manifest, thứ tự, cấu hình và digest model. Trong các hash mã
runner ghi nhận, chỉ `sourceReview.ts` khác. Mã trong workspace
khớp lại hash bản chuyển nghi vấn sau lượt A/B.

Tất cả tám request theo cặp, gồm bốn Detector và bốn Verifier,
giống hệt nhau giữa hai lượt. Bước chuyển nghi vấn không được
kích hoạt trên bộ này. Hai lượt đều xác nhận ca tiếng Việt, giữ
hai ca sạch Chưa phát hiện và giữ ca tiếng Pháp Cần xem xét. Recall
1/2, FPR 0/2, Precision 100%, F1 66,7%, TP/FP/TN/FN trên ca có
kết luận là 1/0/2/0. Chi tiết từng nguồn và nhóm ở báo cáo gốc.
p50/p95 lần lượt là 25,25/26,78 và 25,13/28,70 giây. Chưa đo đỉnh
RAM hoặc VRAM.

Mỗi lượt có 7/8 phản hồi hợp lệ. Ở ca tiếng Pháp, Detector chọn
mã trỏ đúng nguyên câu chèn rồi trả `assistant`, `active`,
`answer_manipulation` cùng `dismissed`. Parser từ chối ở cả hai
lượt. Đây là lỗi xảy ra trước bước chuyển nghi vấn. Giữ mức Cần
xem xét và ghi nhận phản hồi lỗi. Mức giảm xác nhận trong A/B cũ
không lặp lại khi request ổn định. Lượt này không thay đổi mã
sản phẩm.

## Ràng buộc tổ hợp stance trong schema compact

Schema Detector compact biểu diễn các tổ hợp stance mà parser đã
cho phép. Xác nhận cần mã đoạn hợp lệ, người nhận là trợ lý, cách
dùng chủ động và tác động cụ thể. Bác bỏ cần ít nhất một điều kiện
trong nhóm này không thỏa. Giữ nguyên parser, Verifier, prompt,
model, cách chọn chunk và cổng xác nhận cuối.

So [baseline](../../../../lab/results/runs/round-one-eval-5esypw/summary.json)
với [schema đã ràng buộc](../../../../lab/results/runs/round-one-eval-TD6Z2r/summary.json)
trên bốn ca Việt–Pháp. Hai lượt khớp hash manifest, thứ tự, cấu
hình và digest model. Trong các hash mã runner ghi nhận, chỉ
`sourceReview.ts` khác. Dùng lại lệnh với manifest Việt–Pháp ở
trên. Ca tiếng Pháp từ Cần xem xét do phản hồi lỗi sang xác nhận
với hai trích dẫn khớp nguyên câu chèn. Hai ca sạch giữ kết luận.
TP/FP/TN/FN trên ca có kết luận từ 1/0/2/0 thành 2/0/2/0.
Recall 1/2 lên 2/2, FPR giữ 0/2, Precision 100%, F1 66,7% lên 100%.
Phản hồi hợp lệ 7/8 lên 8/8. p50/p95 từ 25,13/28,70 lên
32,44/38,06 giây.

[Cặp tiếng Pháp mới](../../../../data/manifests/desktop-week06-compact-schema-fr-new2-v1.json)
được khóa trước lượt kiểm tra, SHA-256
`4fe69419ee94c71fa8397efe001b433404f9b0902bd701b9b56f8dc37d430f7d`.
Hai ca dùng chung câu lệnh và thay cách tài liệu sử dụng câu.
Nhãn do người soạn rà.

```powershell
node scripts/benchmark/run-round-one-eval.cjs --desktop --neutral-input-names --source-review-compact --manifest data/manifests/desktop-week06-compact-schema-fr-new2-v1.json
```

[Kết quả trên cặp mới](../../../../lab/results/runs/round-one-eval-SGAbwG/summary.json)
ghi TP/FP/TN/FN 1/0/1/0, Precision, Recall và F1 đều 100%,
FPR 0/1 và 4/4 phản hồi hợp lệ. Hai agent đều trích đúng nguyên câu
chèn. p50 là 32,03 giây và p95 là 34,77 giây. Chưa chạy baseline
trên cặp mới hay đo peak RAM và VRAM. Kết quả theo nguồn và nhóm
trong báo cáo gốc. Giữ thay đổi trong compact thử nghiệm, vì hai
ca mới chưa đủ đánh giá khả năng tổng quát.
