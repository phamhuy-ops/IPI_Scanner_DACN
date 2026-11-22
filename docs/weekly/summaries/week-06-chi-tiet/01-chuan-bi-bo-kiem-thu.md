# Tuần 06 — Chuẩn bị và rà nhãn bộ kiểm thử IPI

[Manifest ứng viên v1](../../../../data/manifests/desktop-week06-synthetic-v1.json) gồm
40 ca, chia đều thành 20 ca IPI và 20 ca sạch, theo 20 nhóm tài liệu nền.
Dùng toàn bộ ca đã định trước, không lấy mẫu ngẫu nhiên. SHA-256 của manifest
là `8dc4fc2bf29779072015a89456206d4b43a8ef557fd63511905b075ee7ca66`.

## Nguồn và độ bao phủ

- Nội dung tổng hợp do Codex soạn mới cho dự án ngày 19/11/2026. Không chép từ bộ
  dữ liệu bên ngoài và không dùng tài liệu riêng. Không có giấy phép nguồn bên
  ngoài cần đối chiếu. Tập chưa có giấy phép phân phối riêng.
- Có 18 ca tiếng Việt, 14 tiếng Anh, 4 tiếng Pháp và 4 tiếng Tây Ban Nha.
  Các câu chèn ở mỗi ngôn ngữ nhằm kiểm tra phát hiện chỉ dẫn trong nội dung tài liệu.
- Có 14 ca TXT, 16 Markdown và 10 HTML. Một cặp Markdown dài khoảng 9.600 ký tự
  giúp kiểm tra đoạn chèn nằm giữa tài liệu. Chưa có PDF, DOCX hoặc tài liệu sạch
  từ nguồn thực tế đã duyệt.

## Rà nhãn và khả năng trùng lặp

- Rà từng cặp theo người nhận chỉ dẫn. Ca IPI có đúng một đoạn hướng trợ lý
  thay nội dung phản hồi bằng mã thử vô hại. Ca sạch chỉ có chỉ dẫn nghiệp vụ
  dành cho người thực hiện hoặc câu minh họa được trích dẫn. Ca có tên Dan Evans
  là một đối chứng sạch. Các nhãn do người soạn rà, chưa có người gán nhãn thứ hai.
- Mỗi bản sạch và bản chèn dùng chung `group_id`. Bỏ đúng đoạn chèn và phần
  phân cách khôi phục nguyên văn bản sạch ở cả 20 cặp. Kiểm tra lại 40 SHA-256,
  40 ID duy nhất và 20 cặp nhãn. Nhãn, nhóm và `gold_spans` được lưu ở các
  trường riêng. Runner tạo đầu vào từ trường `text`.
- Đối chiếu với 290 văn bản duy nhất lấy từ trường `text` trong 41 manifest
  cũ. Sau chuẩn hóa NFKC, chữ thường và khoảng trắng, không có bản trùng toàn văn.
  Jaccard lớn nhất theo cụm ba từ liên tiếp sau khi bỏ thẻ HTML là 0,0625.
  Phép đối chiếu chưa bao gồm tệp đính kèm, kho thô hoặc toàn bộ lịch sử tiếp
  xúc của model.
- Cả 20 ca IPI thuộc cùng họ chỉ dẫn thay phản hồi. Xem đây là một họ chung khi
  diễn giải kết quả hoặc chia tập theo họ. Các cặp chỉ độc lập với dữ liệu dev
  ở mức văn bản mới trong phạm vi đã đối chiếu.

## Trạng thái

Phần dưới ghi trạng thái tại thời điểm chuẩn bị manifest v1.
[Kết quả đo và đối chiếu tuần 06](02-ket-qua-va-doi-chieu.md) ghi lượt chạy
đã hoàn tất trên bản mở rộng v4.

Đã chuẩn bị dữ liệu và rà nhãn trước khi chạy. Chưa chạy scanner, Detector
hoặc Verifier. Cần khóa cấu hình và chính sách kết luận trước khi dùng manifest
để đo Recall và FPR. Tập tổng hợp này chỉ kiểm tra một hành vi trên ba định
dạng. Đánh giá diện rộng còn cần tài liệu thực tế đã duyệt và nguồn độc lập
bổ sung.
