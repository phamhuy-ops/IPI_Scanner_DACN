**Hãy hiểu từng phần của bảng điều khiển này:**
- **Cấu trúc** trang với phần tử `<header>` có ý nghĩa chứa điều hướng
- **Hiển thị** tiêu đề ứng dụng nhất quán trên các màn hình để tạo thương hiệu
- **Cung cấp** liên kết đăng xuất dẫn trở lại màn hình đăng nhập
- **Hiển thị** số dư tài khoản hiện tại trong một phần chuyên dụng
- **Tổ chức** dữ liệu giao dịch bằng cách sử dụng bảng HTML được cấu trúc đúng
- **Định nghĩa** tiêu đề bảng cho các cột Ngày, Đối tượng, và Số tiền
- **Để trống** phần thân bảng để chèn nội dung động sau này

> 💡 **Mẹo chuyên nghiệp**: Khi tạo mẫu HTML, nếu bạn muốn xem nó sẽ trông như thế nào, bạn có thể bình luận các dòng `<template>` và `</template>` bằng cách bao quanh chúng với `<!-- -->`.

### 🔄 **Kiểm tra sư phạm**
**Hiểu hệ thống mẫu**: Trước khi triển khai JavaScript, hãy đảm bảo bạn hiểu:
- ✅ Mẫu khác với các phần tử HTML thông thường như thế nào
- ✅ Tại sao mẫu vẫn ẩn cho đến khi được JavaScript kích hoạt
- ✅ Tầm quan trọng của cấu trúc HTML có ý nghĩa trong mẫu
- ✅ Cách mẫu cho phép các thành phần giao diện tái sử dụng

**Tự kiểm tra nhanh**: Điều gì xảy ra nếu bạn loại bỏ các thẻ `<template>` khỏi HTML của mình?
*Trả lời: Nội dung sẽ hiển thị ngay lập tức và mất chức năng mẫu*

**Lợi ích kiến trúc**: Mẫu cung cấp:
- **Tái sử dụng**: Một định nghĩa, nhiều phiên bản
- **Hiệu suất**: Không phân tích HTML dư thừa
- **Dễ bảo trì**: Cấu trúc giao diện tập trung
- **Linh hoạt**: Chuyển đổi nội dung động

✅ Tại sao bạn nghĩ chúng ta sử dụng thuộc tính `id` trên các mẫu? Có thể sử dụng thứ khác như lớp không?

## Đưa mẫu vào hoạt động với JavaScript

Bây giờ chúng ta cần làm cho các mẫu hoạt động. Giống như cách máy in 3D lấy bản thiết kế kỹ thuật số và tạo ra một đối tượng vật lý, JavaScript lấy các mẫu ẩn của chúng ta và tạo ra các phần tử tương tác, có thể nhìn thấy mà người dùng có thể thấy và sử dụng.

Quy trình này tuân theo ba bước nhất quán tạo nền tảng cho phát triển web hiện đại. Một khi bạn hiểu mô hình này, bạn sẽ nhận ra nó trong nhiều framework và thư viện.

Nếu bạn thử tệp HTML hiện tại của mình trong trình duyệt, bạn sẽ thấy rằng nó bị kẹt hiển thị `Loading...`. Đó là vì chúng ta cần thêm một số mã JavaScript để khởi tạo và hiển thị các mẫu HTML.

Khởi tạo một mẫu thường được thực hiện trong 3 bước:

1. Lấy phần tử mẫu trong DOM, ví dụ sử dụng [`document.getElementById`](https://developer.mozilla.org/docs/Web/API/Document/getElementById).
2. Sao chép phần tử mẫu, sử dụng [`cloneNode`](https://developer.mozilla.org/docs/Web/API/Node/cloneNode).
3. Gắn nó vào DOM dưới một phần tử có thể nhìn thấy, ví dụ sử dụng [`appendChild`](https://developer.mozilla.org/docs/Web/API/Node/appendChild).

```mermaid
flowchart TD
    A[🔍 Step 1: Find Template] --> B[📋 Step 2: Clone Template]
    B --> C[🔗 Step 3: Attach to DOM]

    A1["document.getElementById('login')"] --> A
    B1["template.content.cloneNode(true)"] --> B  
    C1["app.appendChild(view)"] --> C

    C --> D[👁️ Template Visible to User]

    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style C fill:#e8f5e8
    style D fill:#fff3e0
```

**Phân tích trực quan quy trình:**
- **Bước 1** xác định mẫu ẩn trong cấu trúc DOM
- **Bước 2** tạo một bản sao làm việc có thể được sửa đổi an toàn
- **Bước 3** chèn bản sao vào khu vực trang có thể nhìn thấy
- **Kết quả** là một màn hình chức năng mà người dùng có thể tương tác

✅ Tại sao chúng ta cần sao chép mẫu trước khi gắn nó vào DOM? Bạn nghĩ điều gì sẽ xảy ra nếu chúng ta bỏ qua bước này?
