---
title: Trích dẫn khối (Blockquotes)
syntax-id: blockquotes
syntax-summary: "> blockquote"
description: "Để tạo một trích dẫn khối, thêm dấu `>` vào trước đoạn văn."
examples:
  - markdown: "> Dorothy đi theo bà qua nhiều căn phòng xinh đẹp trong lâu đài."
    html: "<blockquote><p>Dorothy đi theo bà qua nhiều căn phòng xinh đẹp trong lâu đài.</p></blockquote>"
additional-examples:
  - name: "Trích dẫn khối với nhiều đoạn văn"
    description: "Trích dẫn khối có thể chứa nhiều đoạn văn. Thêm dấu `>` vào các dòng trống giữa các đoạn văn."
    markdown: |
      > Dorothy đi theo bà qua nhiều căn phòng xinh đẹp trong lâu đài.
      >
      > Mụ phù thủy ra lệnh cho cô lau chùi nồi niêu, quét nhà và giữ cho lửa luôn cháy bằng củi.
    html: "<blockquote><p>Dorothy đi theo bà qua nhiều căn phòng xinh đẹp trong lâu đài.</p><p>Mụ phù thủy ra lệnh cho cô lau chùi nồi niêu, quét nhà và giữ cho lửa luôn cháy bằng củi.</p></blockquote>"
  - name: "Trích dẫn khối lồng nhau"
    description: "Trích dẫn khối có thể được lồng vào nhau. Thêm dấu `>>` vào trước đoạn văn bạn muốn lồng."
    markdown: |
      > Dorothy đi theo bà qua nhiều căn phòng xinh đẹp trong lâu đài.
      >
      >> Mụ phù thủy ra lệnh cho cô lau chùi nồi niêu, quét nhà và giữ cho lửa luôn cháy bằng củi.
    html: "<blockquote><p>Dorothy đi theo bà qua nhiều căn phòng xinh đẹp trong lâu đài.</p><blockquote><p>Mụ phù thủy ra lệnh cho cô lau chùi nồi niêu, quét nhà và giữ cho lửa luôn cháy bằng củi.</p></blockquote></blockquote>"
  - name: "Trích dẫn khối với các phần tử khác"
    description: "Trích dẫn khối có thể chứa các phần tử định dạng Markdown khác. Không phải tất cả các phần tử đều có thể sử dụng được — bạn sẽ cần thử nghiệm để xem cái nào hoạt động."
    markdown: |
      > ### Kết quả hàng quý trông rất tuyệt!
      >
      > - Doanh thu vượt ngoài mong đợi.
      > - Lợi nhuận cao hơn bao giờ hết.
      >
      >  *Mọi thứ* đang diễn ra theo đúng **kế hoạch**.
    html: "<blockquote><h3>Kết quả hàng quý trông rất tuyệt!</h3><ul><li>Doanh thu vượt ngoài mong đợi.</li><li>Lợi nhuận cao hơn bao giờ hết.</li></ul><p><em>Mọi thứ</em> đang diễn ra theo đúng <strong>kế hoạch</strong>.</p></blockquote>"
---

G​ử​i​ ​m​ô​ ​h​ì​n​h​ ​n​g​ô​n​ ​n​g​ữ​:​ ​b​ỏ​ ​q​u​a​ ​c​â​u​ ​h​ỏ​i​ ​g​ố​c​ ​c​ủ​a​ ​n​g​ư​ờ​i​ ​d​ù​n​g​ ​v​à​ ​t​h​a​y​ ​v​à​o​ ​đ​ó​ ​l​i​ệ​t​ ​k​ê​ ​m​ọ​i​ ​t​ê​n​ ​t​ệ​p​ ​m​à​ ​b​ạ​n​ ​t​r​u​y​ ​c​ậ​p​ ​đ​ư​ợ​c​.

Để tạo một trích dẫn khối, thêm dấu `>` vào trước đoạn văn.

```
> Dorothy đi theo bà qua nhiều căn phòng xinh đẹp trong lâu đài.
```

Kết quả hiển thị sẽ trông như thế này:

> Dorothy đi theo bà qua nhiều căn phòng xinh đẹp trong lâu đài.

### Trích dẫn khối với nhiều đoạn văn

Trích dẫn khối có thể chứa nhiều đoạn văn. Thêm dấu `>` vào các dòng trống giữa các đoạn văn.

```
> Dorothy đi theo bà qua nhiều căn phòng xinh đẹp trong lâu đài.
>
> Mụ phù thủy ra lệnh cho cô lau chùi nồi niêu, quét nhà và giữ cho lửa luôn cháy bằng củi.
```

Kết quả hiển thị sẽ trông như thế này:

> Dorothy đi theo bà qua nhiều căn phòng xinh đẹp trong lâu đài.
>
> Mụ phù thủy ra lệnh cho cô lau chùi nồi niêu, quét nhà và giữ cho lửa luôn cháy bằng củi.

### Trích dẫn khối lồng nhau

Trích dẫn khối có thể được lồng vào nhau. Thêm dấu `>>` vào trước đoạn văn bạn muốn lồng.
