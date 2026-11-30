# Cơ bản về JavaScript: Kiểu dữ liệu

![Cơ bản về JavaScript - Kiểu dữ liệu](../../../../translated_images/vi/webdev101-js-datatypes.4cc470179730702c.webp)
> Sketchnote bởi [Tomomi Imura](https://twitter.com/girlie_mac)

```mermaid
journey
    title Your JavaScript Data Types Adventure
    section Foundation
      Variables & Constants: 5: You
      Declaration Syntax: 4: You
      Assignment Concepts: 5: You
    section Core Types
      Numbers & Math: 4: You
      Strings & Text: 5: You
      Booleans & Logic: 4: You
    section Apply Knowledge
      Type Conversion: 4: You
      Real-world Examples: 5: You
      Best Practices: 5: You
```

Kiểu dữ liệu là một trong những khái niệm cơ bản trong JavaScript mà bạn sẽ gặp trong mọi chương trình bạn viết. Hãy nghĩ về kiểu dữ liệu như hệ thống lưu trữ mà các thủ thư cổ đại ở Alexandria đã sử dụng – họ có những nơi cụ thể để lưu trữ các cuộn giấy chứa thơ ca, toán học và lịch sử. JavaScript tổ chức thông tin theo cách tương tự với các danh mục khác nhau cho các loại dữ liệu khác nhau.

Trong bài học này, chúng ta sẽ khám phá các kiểu dữ liệu cốt lõi làm cho JavaScript hoạt động. Bạn sẽ học cách xử lý số, văn bản, giá trị đúng/sai và hiểu tại sao việc chọn đúng kiểu dữ liệu lại quan trọng đối với chương trình của bạn. Những khái niệm này có thể trông trừu tượng lúc đầu, nhưng với thực hành, chúng sẽ trở nên quen thuộc.

Hiểu kiểu dữ liệu sẽ làm mọi thứ khác trong JavaScript trở nên rõ ràng hơn. Giống như các kiến trúc sư cần hiểu các vật liệu xây dựng khác nhau trước khi xây dựng một nhà thờ lớn, những nền tảng này sẽ hỗ trợ mọi thứ bạn xây dựng sau này.

## Quiz trước bài học
[Quiz trước bài học](https://ff-quizzes.netlify.app/web/)

Bài học này bao gồm những kiến thức cơ bản về JavaScript, ngôn ngữ mang lại tính tương tác trên web.

> Bạn có thể học bài này trên [Microsoft Learn](https://docs.microsoft.com/learn/modules/web-development-101-variables/?WT.mc_id=academic-77807-sagibbon)!

[![Biến](https://img.youtube.com/vi/JNIXfGiDWM8/0.jpg)](https://youtube.com/watch?v=JNIXfGiDWM8 "Biến trong JavaScript")

[![Kiểu dữ liệu trong JavaScript](https://img.youtube.com/vi/AWfA95eLdq8/0.jpg)](https://youtube.com/watch?v=AWfA95eLdq8 "Kiểu dữ liệu trong JavaScript")

> 🎥 Nhấp vào hình ảnh trên để xem video về biến và kiểu dữ liệu

Hãy bắt đầu với biến và các kiểu dữ liệu mà chúng chứa!

```mermaid
mindmap
  root((JavaScript Data))
    Variables
      let myVar
      const PI = 3.14
      var oldStyle
    Primitive Types
      number
        42
        3.14
        -5
      string
        "Hello"
        'World'
        `Template`
      boolean
        true
        false
      undefined
      null
    Operations
      Arithmetic
        + - * / %
      String Methods
        concatenation
        template literals
      Type Conversion
        implicit
        explicit
```

## Biến

Biến là những khối xây dựng cơ bản trong lập trình. Giống như những lọ được dán nhãn mà các nhà giả kim thời trung cổ sử dụng để lưu trữ các chất khác nhau, biến cho phép bạn lưu trữ thông tin và đặt cho nó một cái tên mô tả để bạn có thể tham chiếu sau này. Cần nhớ tuổi của ai đó? Lưu nó trong một biến gọi là `age`. Muốn theo dõi tên người dùng? Lưu nó trong một biến gọi là `userName`.

Chúng ta sẽ tập trung vào cách tiếp cận hiện đại để tạo biến trong JavaScript. Các kỹ thuật bạn học ở đây đại diện cho nhiều năm phát triển ngôn ngữ và các thực hành tốt nhất được cộng đồng lập trình phát triển.
