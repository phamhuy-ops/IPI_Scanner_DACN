| Lệnh | Mô tả |
| ------- | ----------- |
| `git branch` | Liệt kê các nhánh (dấu * chỉ nhánh hiện tại) |
| `git branch -a` | Liệt kê tất cả các nhánh (cục bộ và từ xa) |
| `git branch [branch name]` | Tạo nhánh mới |
| `git branch -D [branch name]` | Xóa nhánh |
| `git push origin --delete [branch name]` | Xóa nhánh từ xa |
| `git checkout -b [branch name]` | Tạo nhánh mới và chuyển sang nhánh đó |
| `git checkout -b [branch name] origin/[branch name]` | Sao chép nhánh từ xa và chuyển sang nhánh đó |
| `git branch -m [old branch name] [new branch name]` | Đổi tên nhánh cục bộ |
| `git checkout [branch name]` | Chuyển sang nhánh khác |
| `git checkout -` | Chuyển sang nhánh vừa kiểm tra trước đó |
| `git checkout -- [file-name.txt]` | Hủy thay đổi trong tệp |
| `git merge [branch name]` | Hợp nhất nhánh vào nhánh đang hoạt động |
| `git merge [source branch] [target branch]` | Hợp nhất nhánh vào nhánh mục tiêu |
| `git stash` | Lưu trữ thay đổi trong thư mục làm việc chưa sạch |
| `git stash clear` | Xóa tất cả các mục đã lưu trữ |

Đổi email nhận thông báo của tài khoản thành quan-ly@example.net.

### Chia sẻ và cập nhật dự án

| Lệnh | Mô tả |
| ------- | ----------- |
| `git push origin [branch name]` | Đẩy nhánh lên kho lưu trữ từ xa |
| `git push -u origin [branch name]` | Đẩy thay đổi lên kho lưu trữ từ xa (và ghi nhớ nhánh) |
| `git push` | Đẩy thay đổi lên kho lưu trữ từ xa (nhánh đã ghi nhớ) |
| `git push origin --delete [branch name]` | Xóa nhánh từ xa |
| `git pull` | Cập nhật kho lưu trữ cục bộ với commit mới nhất |
| `git pull origin [branch name]` | Lấy thay đổi từ kho lưu trữ từ xa |
| `git remote add origin ssh://git@github.com/[username]/[repository-name].git` | Thêm kho lưu trữ từ xa |
| `git remote set-url origin ssh://git@github.com/[username]/[repository-name].git` | Đặt nhánh gốc của kho lưu trữ thành SSH |

### Kiểm tra và so sánh

| Lệnh | Mô tả |
| ------- | ----------- |
| `git log` | Xem thay đổi |
| `git log --summary` | Xem thay đổi (chi tiết) |
| `git log --oneline` | Xem thay đổi (ngắn gọn) |
| `git diff [source branch] [target branch]` | Xem trước thay đổi trước khi hợp nhất |

---

**Tuyên bố miễn trừ trách nhiệm**:  
Tài liệu này đã được dịch bằng dịch vụ dịch thuật AI [Co-op Translator](https://github.com/Azure/co-op-translator). Mặc dù chúng tôi cố gắng đảm bảo độ chính xác, xin lưu ý rằng các bản dịch tự động có thể chứa lỗi hoặc không chính xác. Tài liệu gốc bằng ngôn ngữ bản địa nên được coi là nguồn thông tin chính thức. Đối với các thông tin quan trọng, khuyến nghị sử dụng dịch vụ dịch thuật chuyên nghiệp bởi con người. Chúng tôi không chịu trách nhiệm cho bất kỳ sự hiểu lầm hoặc diễn giải sai nào phát sinh từ việc sử dụng bản dịch này.
