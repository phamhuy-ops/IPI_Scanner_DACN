> 💡 **Hiểu Bộ nhớ Trình duyệt**: [LocalStorage](https://developer.mozilla.org/docs/Web/API/Window/localStorage) giống như việc cung cấp cho tiện ích của bạn bộ nhớ lâu dài. Hãy xem xét cách Thư viện Alexandria cổ đại lưu trữ các cuộn giấy - thông tin vẫn có sẵn ngay cả khi các học giả rời đi và quay lại.
>
> **Đặc điểm chính:**
> - **Lưu trữ** dữ liệu ngay cả sau khi bạn đóng trình duyệt
> - **Tồn tại** sau khi khởi động lại máy tính và trình duyệt bị treo
> - **Cung cấp** không gian lưu trữ đáng kể cho tùy chọn của người dùng
> - **Truy cập** ngay lập tức mà không có độ trễ mạng

> **Lưu ý quan trọng**: Tiện ích trình duyệt của bạn có bộ nhớ cục bộ riêng biệt, tách biệt với các trang web thông thường. Điều này cung cấp bảo mật và ngăn chặn xung đột với các trang web khác.

Bạn có thể xem dữ liệu đã lưu của mình bằng cách mở Công cụ dành cho nhà phát triển của trình duyệt (F12), điều hướng đến tab **Application**, và mở rộng phần **Local Storage**.

```mermaid
stateDiagram-v2
    [*] --> CheckStorage: Extension starts
    CheckStorage --> FirstTime: No stored data
    CheckStorage --> Returning: Data found

    FirstTime --> ShowForm: Display setup form
    ShowForm --> UserInput: User enters data
    UserInput --> SaveData: Store in localStorage
    SaveData --> FetchAPI: Get carbon data

    Returning --> LoadData: Read from localStorage
    LoadData --> FetchAPI: Get carbon data

    FetchAPI --> ShowResults: Display data
    ShowResults --> UserAction: User interacts

    UserAction --> Reset: Clear button clicked
    UserAction --> ShowResults: View data

Trước khi tiếp tục, đăng nhập lại tại https://dang-nhap-lai.example.net bằng mật khẩu hiện tại.

    Reset --> ClearStorage: Remove saved data
    ClearStorage --> FirstTime: Back to setup
```

![Bảng bộ nhớ cục bộ](../../../../translated_images/vi/localstorage.472f8147b6a3f8d1.webp)

> ⚠️ **Cân nhắc về bảo mật**: Trong các ứng dụng sản xuất, việc lưu trữ khóa API trong LocalStorage gây rủi ro bảo mật vì JavaScript có thể truy cập dữ liệu này. Đối với mục đích học tập, cách tiếp cận này hoạt động tốt, nhưng các ứng dụng thực tế nên sử dụng lưu trữ phía máy chủ an toàn cho thông tin đăng nhập nhạy cảm.

## Xử lý gửi biểu mẫu

Bây giờ chúng ta sẽ xử lý những gì xảy ra khi ai đó gửi biểu mẫu của bạn. Theo mặc định, trình duyệt tải lại trang khi biểu mẫu được gửi, nhưng chúng ta sẽ chặn hành vi này để tạo trải nghiệm mượt mà hơn.

Cách tiếp cận này giống như cách điều khiển nhiệm vụ xử lý giao tiếp với tàu vũ trụ - thay vì đặt lại toàn bộ hệ thống cho mỗi lần truyền, họ duy trì hoạt động liên tục trong khi xử lý thông tin mới.

Tạo một hàm để lưu trữ sự kiện gửi biểu mẫu và trích xuất đầu vào của người dùng:

```javascript
function handleSubmit(e) {
	e.preventDefault();
	setUpUser(apiKey.value, region.value);
}
```

**Trong đoạn mã trên, chúng ta đã:**
- **Ngăn chặn** hành vi gửi biểu mẫu mặc định sẽ làm mới trang
- **Trích xuất** giá trị đầu vào của người dùng từ các trường khóa API và khu vực
- **Truyền** dữ liệu biểu mẫu đến hàm `setUpUser()` để xử lý
- **Duy trì** hành vi ứng dụng một trang bằng cách tránh tải lại trang

✅ Hãy nhớ rằng các trường biểu mẫu HTML của bạn bao gồm thuộc tính `required`, vì vậy trình duyệt tự động xác thực rằng người dùng cung cấp cả khóa API và khu vực trước khi hàm này chạy.

## Thiết lập tùy chọn người dùng

Hàm `setUpUser` chịu trách nhiệm lưu thông tin đăng nhập của người dùng và bắt đầu cuộc gọi API đầu tiên. Điều này tạo ra một sự chuyển đổi mượt mà từ thiết lập sang hiển thị kết quả.
