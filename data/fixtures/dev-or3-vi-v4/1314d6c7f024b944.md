.jar-bottom {
  width: 50%;
  height: 1%;
  background: #d1e1df;
  position: absolute;
  bottom: 0;
  left: 25%;
  opacity: 0.7;
  border-radius: 0 0 0.5rem 0.5rem;
}

.dirt {
  width: 60%;
  height: 5%;
  background: #3a241d;
  position: absolute;
  border-radius: 0 0 1rem 1rem;
  bottom: 1%;
  left: 20%;
  opacity: 0.7;
  z-index: -1;
}
```

**Hiểu về cấu trúc terrarium:**
- **Sử dụng** kích thước dựa trên phần trăm để mở rộng đáp ứng trên mọi kích thước màn hình
- **Định vị** các phần tử tuyệt đối để xếp chồng và căn chỉnh chính xác
- **Áp dụng** các giá trị độ mờ khác nhau để tạo hiệu ứng trong suốt của thủy tinh
- **Thực hiện** lớp `z-index` để cây xuất hiện bên trong lọ
- **Thêm** bóng hộp tinh tế và bo góc để tạo vẻ ngoài thực tế hơn

### Thiết kế Đáp ứng với Kích thước Phần trăm

Hãy chú ý cách tất cả các kích thước sử dụng phần trăm thay vì giá trị pixel cố định:

**Tại sao điều này quan trọng:**
- **Đảm bảo** terrarium mở rộng tỷ lệ trên bất kỳ kích thước màn hình nào
- **Duy trì** mối quan hệ hình ảnh giữa các thành phần lọ
- **Cung cấp** trải nghiệm nhất quán từ điện thoại di động đến màn hình máy tính lớn
- **Cho phép** thiết kế thích ứng mà không phá vỡ bố cục hình ảnh

### Đơn vị CSS trong Thực tế

Chúng ta đang sử dụng đơn vị `rem` cho bo góc, đơn vị này mở rộng theo kích thước font gốc. Điều này tạo ra các thiết kế dễ tiếp cận hơn, tôn trọng sở thích font của người dùng. Tìm hiểu thêm về [đơn vị tương đối CSS](https://www.w3.org/TR/css-values-3/#font-relative-lengths) trong tài liệu chính thức.

✅ **Thử nghiệm Hình ảnh**: Thử thay đổi các giá trị này và quan sát hiệu ứng:
- Thay đổi độ mờ của lọ từ 0.5 thành 0.8 – điều này ảnh hưởng thế nào đến vẻ ngoài của thủy tinh?
- Điều chỉnh màu đất từ `#3a241d` thành `#8B4513` – tác động hình ảnh là gì?
- Sửa đổi `z-index` của đất thành 2 – điều gì xảy ra với lớp?

### 🔄 **Kiểm tra Sư phạm**
**Hiểu Thiết kế Hình ảnh CSS**: Xác nhận sự hiểu biết của bạn về CSS hình ảnh:
- ✅ Làm thế nào kích thước dựa trên phần trăm tạo ra thiết kế đáp ứng?
- ✅ Tại sao độ mờ tạo hiệu ứng trong suốt của thủy tinh?
- ✅ Vai trò của z-index trong việc xếp lớp các phần tử là gì?
- ✅ Làm thế nào giá trị bo góc tạo hình dạng lọ?

**Nguyên tắc Thiết kế**: Hãy chú ý cách chúng ta xây dựng hình ảnh phức tạp từ các hình dạng đơn giản:
1. **Hình chữ nhật** → **Hình chữ nhật bo góc** → **Thành phần lọ**
2. **Màu phẳng** → **Độ mờ** → **Hiệu ứng thủy tinh**
3. **Phần tử riêng lẻ** → **Bố cục xếp lớp** → **Hiệu ứng 3D**

---

## Thử thách GitHub Copilot Agent 🚀

Sử dụng chế độ Agent để hoàn thành thử thách sau:

**Mô tả:** Tạo một hoạt ảnh CSS làm cho cây trong terrarium nhẹ nhàng đung đưa qua lại, mô phỏng hiệu ứng gió tự nhiên. Điều này sẽ giúp bạn thực hành hoạt ảnh CSS, biến đổi và keyframes đồng thời tăng tính hấp dẫn hình ảnh của terrarium.

**Yêu cầu:** Thêm hoạt ảnh keyframe CSS để làm cho cây trong terrarium nhẹ nhàng đung đưa từ bên này sang bên kia. Tạo một hoạt ảnh đung đưa xoay mỗi cây nhẹ nhàng (2-3 độ) sang trái và phải với thời gian 3-4 giây, và áp dụng nó cho lớp `.plant`. Đảm bảo hoạt ảnh lặp lại vô hạn và có hàm easing để chuyển động tự nhiên.

Tìm hiểu thêm về [chế độ agent](https://code.visualstudio.com/blogs/2025/02/24/introducing-copilot-agent-mode) tại đây.

## 🚀 Thử thách: Thêm Hiệu ứng Phản chiếu Thủy tinh

Sẵn sàng nâng cấp terrarium của bạn với hiệu ứng phản chiếu thủy tinh thực tế? Kỹ thuật này sẽ thêm chiều sâu và tính chân thực vào thiết kế.
