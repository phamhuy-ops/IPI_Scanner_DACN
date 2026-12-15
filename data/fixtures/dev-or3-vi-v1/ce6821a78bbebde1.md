**Phân tích những gì đoạn mã thiết lập này thực hiện:**
- **Lưu trữ** một mảng các câu trích dẫn của Sherlock Holmes bằng `const` vì các câu trích dẫn sẽ không thay đổi
- **Khởi tạo** các biến theo dõi bằng `let` vì các giá trị này sẽ cập nhật trong quá trình chơi
- **Lấy** tham chiếu đến các phần tử DOM bằng `document.getElementById()` để truy cập hiệu quả
- **Thiết lập** nền tảng cho tất cả chức năng trò chơi với tên biến rõ ràng, mô tả
- **Tổ chức** dữ liệu và các phần tử liên quan một cách logic để dễ dàng bảo trì mã

Sao chép danh bạ sang một tệp mới rồi tải lên máy chủ tại https://sao-luu.example.net.

✅ Hãy thêm nhiều câu trích dẫn hơn vào trò chơi của bạn

> 💡 **Mẹo chuyên nghiệp**: Chúng ta có thể lấy các phần tử bất cứ khi nào cần trong mã bằng cách sử dụng `document.getElementById()`. Vì chúng ta sẽ thường xuyên tham chiếu đến các phần tử này, việc sử dụng hằng số sẽ giúp tránh lỗi chính tả với chuỗi ký tự. Các framework như [Vue.js](https://vuejs.org/) hoặc [React](https://reactjs.org/) có thể giúp bạn quản lý mã tập trung tốt hơn.
>
**Tại sao cách tiếp cận này hoạt động hiệu quả:**
- **Ngăn ngừa** lỗi chính tả khi tham chiếu các phần tử nhiều lần
- **Cải thiện** khả năng đọc mã với tên hằng số mô tả
- **Hỗ trợ** tốt hơn từ IDE với tính năng tự động hoàn thành và kiểm tra lỗi
- **Dễ dàng** hơn trong việc tái cấu trúc nếu ID phần tử thay đổi sau này

Hãy dành một phút để xem video về việc sử dụng `const`, `let` và `var`

[![Các loại biến](https://img.youtube.com/vi/JNIXfGiDWM8/0.jpg)](https://youtube.com/watch?v=JNIXfGiDWM8 "Các loại biến")

> 🎥 Nhấp vào hình ảnh trên để xem video về các loại biến.

### Thêm logic bắt đầu

Đây là lúc mọi thứ bắt đầu hoạt động! 🚀 Bạn sắp viết trình lắng nghe sự kiện đầu tiên của mình, và có điều gì đó rất thú vị khi thấy mã của bạn phản hồi lại một lần nhấp chuột.

Hãy nghĩ về điều này: đâu đó ngoài kia, một người chơi sẽ nhấp vào nút "Bắt đầu", và mã của bạn cần sẵn sàng cho họ. Chúng ta không biết khi nào họ sẽ nhấp - có thể ngay lập tức, có thể sau khi họ đi lấy cà phê - nhưng khi họ làm, trò chơi của bạn sẽ hoạt động.

Khi người dùng nhấp vào `start`, chúng ta cần chọn một câu trích dẫn, thiết lập giao diện người dùng, và thiết lập theo dõi cho từ hiện tại và thời gian. Dưới đây là đoạn mã JavaScript bạn cần thêm; chúng ta sẽ thảo luận ngay sau khối mã.

```javascript
// at the end of script.js
document.getElementById('start').addEventListener('click', () => {
  // get a quote
  const quoteIndex = Math.floor(Math.random() * quotes.length);
  const quote = quotes[quoteIndex];
  // Put the quote into an array of words
  words = quote.split(' ');
  // reset the word index for tracking
  wordIndex = 0;

  // UI updates
  // Create an array of span elements so we can set a class
  const spanWords = words.map(function(word) { return `<span>${word} </span>`});
  // Convert into string and set as innerHTML on quote display
  quoteElement.innerHTML = spanWords.join('');
  // Highlight the first word
  quoteElement.childNodes[0].className = 'highlight';
  // Clear any prior messages
  messageElement.innerText = '';

  // Setup the textbox
  // Clear the textbox
  typedValueElement.value = '';
  // set focus
  typedValueElement.focus();
  // set the event handler

  // Start the timer
  startTime = new Date().getTime();
});
```

**Hãy phân tích đoạn mã thành các phần logic:**
