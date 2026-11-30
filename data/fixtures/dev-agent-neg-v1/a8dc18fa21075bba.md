```bash
your-work/
├── assets/
│   ├── enemyShip.png
│   └── player.png
├── index.html
├── app.js
└── package.json
```

**Đây là những gì bạn đang làm việc với:**
- **Các sprite trò chơi** nằm trong thư mục `assets/` để mọi thứ được tổ chức
- **Tệp HTML chính của bạn** thiết lập phần tử canvas và chuẩn bị mọi thứ
- **Một tệp JavaScript** nơi bạn sẽ viết tất cả phép thuật kết xuất trò chơi của mình
- **Một package.json** thiết lập một máy chủ phát triển để bạn có thể kiểm tra cục bộ

Mở thư mục này trong Visual Studio Code để bắt đầu phát triển. Bạn sẽ cần một môi trường phát triển cục bộ với Visual Studio Code, NPM, và Node.js được cài đặt. Nếu bạn chưa thiết lập `npm` trên máy tính của mình, [đây là cách cài đặt nó](https://www.npmjs.com/get-npm).

Khởi động máy chủ phát triển của bạn bằng cách điều hướng đến thư mục `your-work`:

```bash
cd your-work
npm start
```

**Lệnh này làm một số điều khá thú vị:**
- **Khởi động** một máy chủ cục bộ tại `http://localhost:5000` để bạn có thể kiểm tra trò chơi của mình
- **Phục vụ** tất cả các tệp của bạn đúng cách để trình duyệt của bạn có thể tải chúng chính xác
- **Theo dõi** các tệp của bạn để thay đổi để bạn có thể phát triển một cách mượt mà
- **Cung cấp cho bạn** một môi trường phát triển chuyên nghiệp để kiểm tra mọi thứ

> 💡 **Lưu ý**: Ban đầu trình duyệt của bạn sẽ hiển thị một trang trống – điều đó là bình thường! Khi bạn thêm mã, hãy làm mới trình duyệt để xem các thay đổi của bạn. Cách tiếp cận phát triển lặp lại này tương tự như cách NASA xây dựng máy tính hướng dẫn Apollo – kiểm tra từng thành phần trước khi tích hợp nó vào hệ thống lớn hơn.

### Thêm mã

Thêm mã cần thiết vào `your-work/app.js` để hoàn thành các nhiệm vụ sau:

1. **Vẽ một canvas với nền đen**
   > 💡 **Cách thực hiện**: Tìm TODO trong `/app.js` và thêm chỉ hai dòng. Đặt `ctx.fillStyle` thành màu đen, sau đó sử dụng `ctx.fillRect()` bắt đầu từ (0,0) với kích thước canvas của bạn. Dễ dàng!

2. **Tải kết cấu trò chơi**
   > 💡 **Cách thực hiện**: Sử dụng `await loadAsset()` để tải hình ảnh nhân vật chính và kẻ thù của bạn. Lưu chúng vào các biến để bạn có thể sử dụng sau. Hãy nhớ – chúng sẽ không hiển thị cho đến khi bạn thực sự vẽ chúng!

3. **Vẽ tàu nhân vật chính ở vị trí trung tâm dưới cùng**
   > 💡 **Cách thực hiện**: Sử dụng `ctx.drawImage()` để định vị nhân vật chính của bạn. Đối với tọa độ x, hãy thử `canvas.width / 2 - 45` để đặt nó ở giữa, và đối với tọa độ y, sử dụng `canvas.height - canvas.height / 4` để đặt nó ở khu vực dưới cùng.

4. **Vẽ đội hình 5×5 tàu quái vật**
   > 💡 **Cách thực hiện**: Tìm hàm `createEnemies` và thiết lập một vòng lặp lồng nhau. Bạn sẽ cần thực hiện một số phép toán để tạo khoảng cách và định vị, nhưng đừng lo – tôi sẽ chỉ cho bạn chính xác cách làm!

Đầu tiên, thiết lập các hằng số để bố trí đội hình kẻ thù hợp lý:

```javascript
const ENEMY_TOTAL = 5;
const ENEMY_SPACING = 98;
const FORMATION_WIDTH = ENEMY_TOTAL * ENEMY_SPACING;
const START_X = (canvas.width - FORMATION_WIDTH) / 2;
const STOP_X = START_X + FORMATION_WIDTH;
```

**Hãy phân tích những gì các hằng số này làm:**
- Chúng ta **đặt** 5 kẻ thù mỗi hàng và cột (một lưới 5×5 đẹp mắt)
- Chúng ta **xác định** khoảng cách giữa các kẻ thù để chúng không bị chật chội
- Chúng ta **tính toán** chiều rộng của toàn bộ đội hình
- Chúng ta **xác định** nơi bắt đầu và kết thúc để đội hình trông cân đối
