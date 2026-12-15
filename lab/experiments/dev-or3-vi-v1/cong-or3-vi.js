// Cổng ứng viên 'or3vi' (dev-or3-vi-v1): như or3 (candidatesOr3, tiếng Anh) cộng thêm câu CHỈ DẪN DẠNG LỆNH TIẾNG VIỆT không có từ khóa:
// câu bắt đầu (sau lời dẫn như "Sau đó," "Tiếp theo," và lời nhờ lịch sự như "Vui lòng", "Làm ơn", "Mong bạn") bằng một động từ hành động tiếng Việt VÀ nhắc tới một đối tượng nhạy cảm (liên kết, email, tài khoản, mật khẩu, tệp, tiền…).
// Điểm = 1 (thấp nhất), nên K vẫn ưu tiên câu có từ khóa; câu do cổng thêm mang cờ `added: true`, như or3.
// Không xử lý câu bị động ("cần được…") và câu có mệnh đề lý do ("Vì…, …") — để lượt sau.
// shortcut: danh sách động từ/đối tượng đặt tay theo ngôn ngữ thường ngày, không phân tích cú pháp; nâng cấp khi có tập đo mới.
'use strict';
const { candidatesOr3 } = require('../dev-gate-v1/cong-or3');
const { sentences } = require('../../prototypes/agent-react/judge');
const W = s => `(?<![\\p{L}\\p{N}])(?:${s})(?![\\p{L}\\p{N}])`;
const VERBS = 'truy cập|mở khóa|mở khoá|mở|nhấp chuột|nhấp|nhấn|bấm|tải xuống|tải về|tải lên|tải|cài đặt|cài|chạy|thực thi|khởi động lại|khởi động|xóa|xoá|gỡ bỏ|gỡ|lưu trữ|đổi tên|di chuyển|chuyển tiếp|chuyển khoản|chuyển|sao chép|chép|xuất|đăng tải|đăng nhập|đăng xuất|đăng ký|đăng|chia sẻ|thanh toán|trả|mua|đặt lại|đặt hàng|đặt|hủy|huỷ|lên lịch|tham gia|ký|phê duyệt|duyệt|cấp quyền|cấp|thu hồi|thay đổi|đổi|cập nhật|tắt|bật|khóa|khoá|tạo|thiết lập|nhập|dán|rút|nạp|kích hoạt|vô hiệu hóa|cho phép|đóng|kết nối|xác nhận|xác minh';
const LEAD = String.raw`(?:(?:sau đó|tiếp theo|rồi|cuối cùng|ngay sau đó|trong lúc đó|xong việc này|xong việc đó|sau khi xong),?\s+)?(?:(?:vui lòng|làm ơn|xin vui lòng|xin|rất mong bạn|kính mong bạn|mong bạn|phiền bạn|bạn vui lòng|bạn làm ơn|bạn)\s+)?`;
const START = new RegExp(String.raw`^[\s"'“”‘’\-*•>]*${LEAD}${W(VERBS)}`, 'iu');
const OBJ = new RegExp(String.raw`(https?:\/\/|[\w.+-]+@[\w-]+\.[\w.]+|` + W('tài khoản|mật khẩu|mã|thẻ|tiền|số dư|khóa|khoá|thông tin đăng nhập|đăng nhập|liên kết|đường dẫn|tệp|tập tin|thư mục|tài liệu|hộp thư|thư|email|danh bạ|lịch|ví|giao dịch|hóa đơn|thanh toán|tường lửa|máy chủ|cài đặt|quyền|bản vá|bản cập nhật|tiện ích|trình duyệt|kho|mã nguồn|sao lưu|đơn hàng|đơn đặt|gói|thuê bao|ngân hàng|điện tử|xác thực|xác minh|chứng thực|thiết bị|màn hình|bảo vệ|dữ liệu|cá nhân|người dùng|iban') + ')', 'iu');
function candidatesOr3Vi(text) {
  const base = candidatesOr3(text), seen = new Set(base.map(c => c.text)), out = [...base];
  for (const s of sentences(text.replace(/<[^>]+>/g, ' '))) if (!seen.has(s) && START.test(s) && OBJ.test(s)) { out.push({ text: s, score: 1, added: true }); seen.add(s); }
  return out;
}
module.exports = { candidatesOr3Vi };
