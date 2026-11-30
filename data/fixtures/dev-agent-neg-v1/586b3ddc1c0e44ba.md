	// Find the index for color mapping
	const num = (element) => element > closestNum;
	const scaleIndex = co2Scale.findIndex(num);

	const closestColor = colors[scaleIndex];
	console.log(scaleIndex, closestColor);

	// Send color update message to background script
	chrome.runtime.sendMessage({ action: 'updateIcon', value: { color: closestColor } });
}
```

**Hãy phân tích hàm nhỏ thông minh này:**
- **Thiết lập** hai mảng - một cho mức CO2, một cho màu sắc (xanh lá cây = sạch, nâu = bẩn!)
- **Tìm** kết quả gần nhất với giá trị CO2 thực tế của chúng ta bằng cách sử dụng một số sắp xếp mảng thông minh
- **Lấy** màu sắc phù hợp bằng phương pháp findIndex()
- **Gửi** một thông điệp đến script nền của Chrome với màu sắc đã chọn
- **Sử dụng** template literals (những dấu backtick) để định dạng chuỗi gọn gàng hơn
- **Giữ** mọi thứ được tổ chức với các khai báo const

API `chrome.runtime` [API](https://developer.chrome.com/extensions/runtime) giống như hệ thần kinh của tiện ích của bạn - nó xử lý tất cả các giao tiếp và nhiệm vụ phía sau:

> "Sử dụng API chrome.runtime để truy xuất trang nền, trả về chi tiết về manifest, và lắng nghe cũng như phản hồi các sự kiện trong vòng đời ứng dụng hoặc tiện ích. Bạn cũng có thể sử dụng API này để chuyển đổi đường dẫn tương đối của URL thành URL đầy đủ."

**Tại sao API Chrome Runtime lại hữu ích:**
- **Cho phép** các phần khác nhau của tiện ích của bạn giao tiếp với nhau
- **Xử lý** công việc nền mà không làm đóng băng giao diện người dùng
- **Quản lý** các sự kiện vòng đời của tiện ích của bạn
- **Làm cho** việc truyền thông điệp giữa các script trở nên dễ dàng

✅ Nếu bạn đang phát triển tiện ích trình duyệt này cho Edge, có thể bạn sẽ ngạc nhiên khi thấy rằng bạn đang sử dụng API chrome. Các phiên bản trình duyệt Edge mới hơn chạy trên engine trình duyệt Chromium, vì vậy bạn có thể tận dụng các công cụ này.

```mermaid
architecture-beta
    group browser(logos:chrome)[Browser]

    service popup(logos:html5)[Popup UI] in browser
    service content(logos:javascript)[Content Script] in browser
    service background(database)[Background Script] in browser
    service api(logos:api)[External API] in browser

    popup:R -- L:content
    content:R -- L:background
    background:T -- B:api
    content:T -- B:api

    junction junctionCenter in browser
    popup:R -- L:junctionCenter
    junctionCenter:R -- L:background
```

> **Mẹo chuyên nghiệp**: Nếu bạn muốn profile một tiện ích trình duyệt, hãy mở công cụ dành cho nhà phát triển từ chính tiện ích đó, vì nó là một phiên bản trình duyệt riêng biệt. Điều này cung cấp cho bạn các số liệu hiệu suất cụ thể của tiện ích.

### Đặt màu biểu tượng mặc định

Trước khi chúng ta bắt đầu lấy dữ liệu thực, hãy cung cấp cho tiện ích của chúng ta một điểm khởi đầu. Không ai thích nhìn vào một biểu tượng trống hoặc trông như bị lỗi. Chúng ta sẽ bắt đầu với màu xanh lá cây để người dùng biết tiện ích đang hoạt động ngay từ lúc họ cài đặt.

Trong hàm `init()` của bạn, hãy thiết lập màu biểu tượng xanh lá cây mặc định:

```javascript
chrome.runtime.sendMessage({
	action: 'updateIcon',
	value: {
		color: 'green',
	},
});
```

**Những gì khởi tạo này đạt được:**
- **Đặt** màu xanh lá cây trung tính làm trạng thái mặc định
- **Cung cấp** phản hồi trực quan ngay lập tức khi tiện ích tải
- **Thiết lập** mô hình giao tiếp với script nền
- **Đảm bảo** người dùng thấy một tiện ích hoạt động trước khi dữ liệu tải

### Gọi hàm, thực thi lệnh gọi
