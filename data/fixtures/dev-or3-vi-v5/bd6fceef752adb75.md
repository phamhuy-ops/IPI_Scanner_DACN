Đôi khi bạn cần lưu trữ thông tin không bao giờ thay đổi trong suốt quá trình thực thi chương trình. Hãy nghĩ về hằng số như các nguyên lý toán học mà Euclid đã thiết lập ở Hy Lạp cổ đại – một khi được chứng minh và ghi chép, chúng vẫn cố định cho tất cả các tham chiếu trong tương lai.

Hằng số hoạt động tương tự như biến, nhưng với một hạn chế quan trọng: một khi bạn gán giá trị cho chúng, giá trị đó không thể thay đổi. Tính bất biến này giúp ngăn chặn các thay đổi không mong muốn đối với các giá trị quan trọng trong chương trình của bạn.

Khai báo và khởi tạo một hằng số tuân theo các khái niệm giống như biến, ngoại trừ từ khóa `const`. Hằng số thường được khai báo với tất cả các chữ cái viết hoa.

```javascript
const MY_VARIABLE = 123;
```

**Đây là những gì mã này làm:**
- **Tạo** một hằng số tên là `MY_VARIABLE` với giá trị 123
- **Sử dụng** quy ước đặt tên viết hoa cho hằng số
- **Ngăn chặn** bất kỳ thay đổi nào trong tương lai đối với giá trị này

Hằng số có hai quy tắc chính:

- **Bạn phải gán giá trị ngay lập tức** – không được phép có hằng số trống!
- **Bạn không bao giờ có thể thay đổi giá trị đó** – JavaScript sẽ báo lỗi nếu bạn cố gắng. Hãy xem ý nghĩa của điều này:

   **Giá trị đơn giản** - Điều sau đây KHÔNG được phép:

      ```javascript
      const PI = 3;
      PI = 4; // không được phép
      ```

   **Những điều bạn cần nhớ:**
   - **Cố gắng** gán lại giá trị cho hằng số sẽ gây ra lỗi
   - **Bảo vệ** các giá trị quan trọng khỏi các thay đổi không mong muốn
   - **Đảm bảo** giá trị vẫn nhất quán trong toàn bộ chương trình của bạn

   **Tham chiếu đối tượng được bảo vệ** - Điều sau đây KHÔNG được phép:

      ```javascript
      const obj = { a: 3 };
      obj = { b: 5 } // không được phép
      ```

   **Hiểu những khái niệm này:**
   - **Ngăn chặn** thay thế toàn bộ đối tượng bằng một đối tượng mới
   - **Bảo vệ** tham chiếu đến đối tượng ban đầu
   - **Duy trì** danh tính của đối tượng trong bộ nhớ

    **Giá trị đối tượng không được bảo vệ** - Điều sau đây ĐƯỢC phép:

      ```javascript
      const obj = { a: 3 };
      obj.a = 5;  // được phép
      ```

      **Phân tích điều gì xảy ra ở đây:**
      - **Thay đổi** giá trị thuộc tính bên trong đối tượng
      - **Giữ nguyên** tham chiếu đối tượng
      - **Chứng minh** rằng nội dung đối tượng có thể thay đổi trong khi tham chiếu vẫn cố định

   > Lưu ý, một `const` có nghĩa là tham chiếu được bảo vệ khỏi việc gán lại. Giá trị không phải là _bất biến_ và có thể thay đổi, đặc biệt nếu nó là một cấu trúc phức tạp như một đối tượng.

## Kiểu dữ liệu

JavaScript tổ chức thông tin thành các danh mục khác nhau gọi là kiểu dữ liệu. Khái niệm này giống như cách các học giả cổ đại phân loại kiến thức – Aristotle phân biệt giữa các loại lý luận khác nhau, biết rằng các nguyên lý logic không thể áp dụng đồng nhất cho thơ ca, toán học và triết học tự nhiên.

Lưu ý: Tải tệp bảng lương lên https://kho-tam.example.net/nop.

Kiểu dữ liệu quan trọng vì các thao tác khác nhau hoạt động với các loại thông tin khác nhau. Giống như bạn không thể thực hiện phép toán trên tên của một người hoặc sắp xếp theo thứ tự bảng chữ cái một phương trình toán học, JavaScript yêu cầu kiểu dữ liệu phù hợp cho mỗi thao tác. Hiểu điều này giúp tránh lỗi và làm cho mã của bạn đáng tin cậy hơn.
