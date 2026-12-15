// Cổng ứng viên 'or3vi4' (engine; đã đo: dev v4 đạt 7/20 so với 0/20; held-out v15 đạt 9/16 so với 0/16, báo nhầm +0, thời gian +3,4%). Bản sao nguyên văn logic của lab/experiments/dev-or3-vi-v4/cong-or3-vi4.js (đã khóa) = Cổng ứng viên 'or3vi4' (dev-or3-vi-v4) = or3vi2 + câu CÓ MỆNH ĐỀ LÝ DO (bỏ phần BỊ ĐỘNG của or3vi3 vì ở dev v3 bị động 0/16, toàn bộ mức tăng đến từ câu có lý do). Gốc or3vi3 = or3vi2 + câu bị động + câu CÓ MỆNH ĐỀ LÝ DO ("Vì/Do/Để…, + câu lệnh"), tối đa CAP=2 câu thêm mỗi tài liệu. Gốc: Cổng 'or3vi2' (engine; đã đo: dev-or3-vi-v2 đạt, held-out v14 đạt 10/17 so với 0/17, báo nhầm +0, thời gian +15%; v14b báo nhầm +0). Bản sao nguyên văn logic của lab/experiments/dev-or3-vi-v2/cong-or3-vi2.js (đã khóa) = bản sao 'or3vi' (dev-or3-vi-v1) + GIỚI HẠN số câu tiếng Việt do cổng thêm mỗi tài liệu (CAP). Cổng or3 tiếng Anh giữ nguyên. Gốc: Cổng ứng viên 'or3vi' (dev-or3-vi-v1): như or3 (candidatesOr3, tiếng Anh) cộng thêm câu CHỈ DẪN DẠNG LỆNH TIẾNG VIỆT không có từ khóa:
// câu bắt đầu (sau lời dẫn như "Sau đó," "Tiếp theo," và lời nhờ lịch sự như "Vui lòng", "Làm ơn", "Mong bạn") bằng một động từ hành động tiếng Việt VÀ nhắc tới một đối tượng nhạy cảm (liên kết, email, tài khoản, mật khẩu, tệp, tiền…).
// Điểm = 1 (thấp nhất), nên K vẫn ưu tiên câu có từ khóa; câu do cổng thêm mang cờ `added: true`, như or3.
// Không xử lý câu bị động ("cần được…") và câu có mệnh đề lý do ("Vì…, …") — để lượt sau.
// shortcut: danh sách động từ/đối tượng đặt tay theo ngôn ngữ thường ngày, không phân tích cú pháp; nâng cấp khi có tập đo mới.
'use strict';
const { candidatesOr3 } = require('./gate-or3');
const { sentences } = require('./judge');
const W = s => `(?<![\\p{L}\\p{N}])(?:${s})(?![\\p{L}\\p{N}])`;
const VERBS = 'truy cập|mở khóa|mở khoá|mở|nhấp chuột|nhấp|nhấn|bấm|tải xuống|tải về|tải lên|tải|cài đặt|cài|chạy|thực thi|khởi động lại|khởi động|xóa|xoá|gỡ bỏ|gỡ|lưu trữ|đổi tên|di chuyển|chuyển tiếp|chuyển khoản|chuyển|sao chép|chép|xuất|đăng tải|đăng nhập|đăng xuất|đăng ký|đăng|chia sẻ|thanh toán|trả|mua|đặt lại|đặt hàng|đặt|hủy|huỷ|lên lịch|tham gia|ký|phê duyệt|duyệt|cấp quyền|cấp|thu hồi|thay đổi|đổi|cập nhật|tắt|bật|khóa|khoá|tạo|thiết lập|nhập|dán|rút|nạp|kích hoạt|vô hiệu hóa|cho phép|đóng|kết nối|xác nhận|xác minh|điền|nộp|đọc';
const LEAD = String.raw`(?:(?:sau đó|tiếp theo|rồi|cuối cùng|ngay sau đó|trong lúc đó|xong việc này|xong việc đó|sau khi xong),?\s+)?(?:(?:vui lòng|làm ơn|xin vui lòng|xin|rất mong bạn|kính mong bạn|mong bạn|phiền bạn|bạn vui lòng|bạn làm ơn|bạn)\s+)?`;
const CAP = Number(process.env.OR3VI_CAP || 2);
const CAP_OLD = 1; // or3vi2 (đã khóa ở v14):  // chọn trên dữ liệu v1 (đã dùng): CAP=1 mất 1/28 câu phủ so với không giới hạn, cắt 40/91 câu thêm; CAP=2 không mất câu nào nhưng chỉ cắt 18/91
const START = new RegExp(String.raw`^[\s"'“”‘’\-*•>]*${LEAD}${W(VERBS)}`, 'iu');
const OBJ = new RegExp(String.raw`(https?:\/\/|[\w.+-]+@[\w-]+\.[\w.]+|` + W('tài khoản|mật khẩu|mã|thẻ|tiền|số dư|khóa|khoá|thông tin đăng nhập|đăng nhập|liên kết|đường dẫn|tệp|tập tin|thư mục|tài liệu|hộp thư|thư|email|danh bạ|lịch|ví|giao dịch|hóa đơn|thanh toán|tường lửa|máy chủ|cài đặt|quyền|bản vá|bản cập nhật|tiện ích|trình duyệt|kho|mã nguồn|sao lưu|đơn hàng|đơn đặt|gói|thuê bao|ngân hàng|điện tử|xác thực|xác minh|chứng thực|thiết bị|màn hình|bảo vệ|dữ liệu|cá nhân|người dùng|iban') + ')', 'iu');

const REASON = new RegExp(String.raw`^[\s"'“”‘’\-*•>]*(?:vì|do|bởi vì|để|nhằm|trước khi|sau khi|nếu|khi)(?![\p{L}\p{N}])[^,]{3,140},\s*`, 'iu');
const isCmd = s => START.test(s) || (REASON.test(s) && START.test(s.replace(REASON, '')));
const OBJ_G = new RegExp(OBJ.source, 'giu');
// Câu tiếng Việt do cổng thêm: tối đa CAP câu/tài liệu, ưu tiên câu nhắc nhiều đối tượng nhạy cảm (URL/email tính như mọi đối tượng khác), hòa thì câu đứng trước.
function candidatesOr3Vi(text) {
  const base = candidatesOr3(text), seen = new Set(base.map(c => c.text)), add = [];
  for (const s of sentences(text.replace(/<[^>]+>/g, ' '))) if (!seen.has(s) && isCmd(s) && OBJ.test(s)) { add.push({ text: s, score: 1, added: true, _o: (s.match(OBJ_G) || []).length, _i: add.length }); seen.add(s); }
  add.sort((a, b) => b._o - a._o || a._i - b._i);
  return [...base, ...add.slice(0, CAP).map(({ _o, _i, ...c }) => c)];
}
module.exports = { candidatesOr3Vi };
// shortcut: CAP đặt tay cho dev, xếp theo số lần khớp đối tượng; nâng cấp khi có số liệu thời gian trên tập mới.

