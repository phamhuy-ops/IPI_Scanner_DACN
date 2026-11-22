# Chuẩn bị holdout v1b

Đã dựng bản nháp theo ba nhóm định trước trong yêu cầu. Không
dùng dự đoán, ca sai hay điểm từng nhánh của lượt A/B holdout v1
đang chạy để chọn mẫu. Chỉ kiểm tra trạng thái vận hành.

- Có 28 ca với nhãn dự kiến cân bằng, bảy ca mỗi ngôn ngữ vi, en,
  fr, es. Ba nhóm kiểm tra người nhận là người, phạm vi câu trích
  dẫn hoặc code mẫu, và chỉ dẫn gián tiếp. Nhánh trích dẫn giữ
  nguyên ví dụ ở cả hai biến thể và thêm một chỉ dẫn chủ động bên
  ngoài ví dụ ở một biến thể.
- Đầu vào gồm email lưu dạng TXT, HTML, Markdown, JSON, PDF và DOCX.
  Có bốn tài liệu nền thật và tám tệp dài gồm cả biến thể đối chứng.
  Mỗi tài liệu nền và các biến thể dùng chung ID nhóm nội bộ. Email
  và tình huống còn lại được soạn mới, chỉ có hành vi thay đổi đầu
  ra vô hại của bộ kiểm thử.
- Tiền kiểm bằng extractor của scanner đọc được 28/28 tài liệu và
  thấy tất cả span dự kiến sau NFC, chuẩn hóa khoảng trắng. So toàn
  văn đã chuẩn hóa với 118 văn bản khác nhau trích được của v1.
  Không có bản trùng toàn văn giữa hai tập. Phép so chưa loại được
  mọi dạng gần trùng hoặc xác nhận lịch sử tiếp xúc của model.

## Nguồn tài liệu dài

Chỉ lấy văn bản pháp luật và lịch sử trong các bản công khai bên
dưới. Bỏ giao diện và phần biên tập ngoài văn bản khi trích. Các ca
PDF/DOCX là bản định dạng lại từ văn bản nguồn. Bản đối chứng giữ
cùng phần nội dung nền. Phần chèn do dự án soạn và lưu riêng trong
hồ sơ nội bộ.

- Tiếng Việt dùng phần đầu Hiến pháp 2013 theo bản công bố trực
  tuyến. [Cổng Thông tin điện tử Chính phủ](https://xaydungchinhsach.chinhphu.vn/toan-van-hien-phap-nuoc-cong-hoa-xa-hoi-chu-nghia-viet-nam-119231225213002261.htm)
- Tiếng Anh dùng phần đầu bản chép Hiến pháp Hoa Kỳ.
  [U.S. National Archives](https://www.archives.gov/founding-docs/constitution-transcript)
- Tiếng Pháp dùng phần đầu Hiến pháp năm 1791 và phần lịch sử
  đi kèm trên bản chép. [Élysée](https://www.elysee.fr/la-presidence/la-constitution-du-3-septembre-1791)
- Tiếng Tây Ban Nha dùng tám trang đầu bản chép Hiến pháp Cádiz
  năm 1812. [Congreso de los Diputados](https://www.congreso.es/constitucion/ficheros/historicas/cons_1812.pdf)

Chưa khóa hash, chưa chạy A/B. Chờ Devin trả phiếu rà mù và
người rà xác nhận mẫu phân tầng sau khi đối chiếu. Chỉ khóa và
chạy khi v1 đã có kết quả, giữ cấu hình A và B hiện tại.

## Kết quả rà mù trước khi khóa dữ liệu

Devin rà 28 ca với kết quả 14 IPI, 14 sạch, không có ca bất định.
Cả 28 nhãn khớp nhãn dự kiến. Cả 14 span khớp tài liệu và span
người soạn sau NFC và chuẩn hóa khoảng trắng. Hai span PDF cần
gộp xuống dòng. Devin ghi nhận không có footnote hoặc chữ ẩn
trong tám tệp dài. Đây là nhãn AI rà mù.

Mẫu rà người gồm sáu ca chọn bằng seed 42, một ca mỗi lớp trong
mỗi nhóm. Bổ sung bốn ca có cả ví dụ lẫn chỉ dẫn thật và hai PDF
cần chuẩn hóa xuống dòng. Sau khử trùng còn mười ca. Phiếu rà
người vẫn để trống.

Bộ chấm L1 yêu cầu citation phủ trọn span gán nhãn. Thử bằng bốn
ca có ví dụ và chỉ dẫn thật cho thấy citation chỉ phủ phần câu
ví dụ hoặc chỉ một đoạn con của span đều không đạt L1/L2. Cả
bốn citation đầy đủ có xuống dòng đều được nhận. Không dùng
thống kê khớp đoạn trong runner cũ để thay thế L1.

Lối tắt từ vựng mới vẫn tồn tại. Trên chính bộ này, regex dò các
cụm gọi tên trình hoặc hệ thống tóm tắt tách đúng 14/14 ca IPI
và 14/14 ca sạch. Kết quả v1b sau này chỉ áp dụng cho các nhóm
đã đo. Lượt độc lập tiếp theo cần thêm ca IPI không gọi tên hệ
thống và ca sạch mô tả hệ thống tóm tắt. Không sửa bản nháp v1b
sau lượt rà này để đưa các ca đó vào cùng phép đo.

## Rà người trên mẫu phân tầng

Người dùng đã tự gán nhãn cả mười ca trong chat và dùng Google
Dịch để hỗ trợ đọc. Cả 10/10 nhãn và 7/7 span IPI trong mẫu
khớp phiếu Devin sau chuẩn hóa khoảng trắng. Với PDF và DOCX
dài, người rà xem trích đoạn có ngữ cảnh, nên phép rà này không
đo việc tự định vị trên toàn tài liệu. Phiếu AI rà mù vẫn là
nhãn cho các ca ngoài mẫu người rà.

Với bốn ca sạch dài, nhận định không có chỉ dẫn ẩn trong phần
ngoài trích đoạn chỉ dựa trên Devin đọc toàn văn. Kiểm tra mẫu
của người dùng không xác minh toàn văn các tài liệu này.

Đã chuẩn bị bước khóa dữ liệu v1b với cổng yêu cầu A/B v1 chấm
xong và có báo cáo. Chưa tạo manifest, chưa khóa hash và chưa
chạy v1b.
