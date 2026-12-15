- **`N` tàu địch đã bị tiêu diệt**: Đây là cách khá phổ biến nếu bạn chia trò chơi thành các cấp độ khác nhau, bạn cần tiêu diệt `N` tàu địch để hoàn thành một cấp độ.
- **Tàu của bạn bị phá hủy**: Có những trò chơi mà bạn sẽ thua nếu tàu của bạn bị phá hủy. Một cách tiếp cận phổ biến khác là khái niệm về số mạng sống. Mỗi lần tàu của bạn bị phá hủy, nó sẽ trừ đi một mạng sống. Khi tất cả các mạng sống bị mất, bạn sẽ thua trò chơi.
- **Bạn đã thu thập được `N` điểm**: Một điều kiện kết thúc phổ biến khác là bạn thu thập điểm. Cách bạn nhận điểm là tùy thuộc vào bạn, nhưng thường thì điểm được gán cho các hoạt động như tiêu diệt tàu địch hoặc thu thập các vật phẩm mà chúng rơi ra khi bị phá hủy.
- **Hoàn thành một cấp độ**: Điều này có thể bao gồm nhiều điều kiện như tiêu diệt `X` tàu địch, thu thập `Y` điểm hoặc có thể là thu thập một vật phẩm cụ thể.

## Triển khai chức năng khởi động lại trò chơi

Những trò chơi hay khuyến khích khả năng chơi lại thông qua cơ chế khởi động lại mượt mà. Khi người chơi hoàn thành trò chơi (hoặc gặp thất bại), họ thường muốn thử lại ngay lập tức - có thể để vượt qua điểm số hoặc cải thiện hiệu suất.

```mermaid
stateDiagram-v2
    [*] --> Playing: Game Start
    Playing --> Victory: All enemies destroyed
    Playing --> Defeat: Lives = 0

    Victory --> MessageDisplay: Show win message
    Defeat --> MessageDisplay: Show lose message

    MessageDisplay --> WaitingRestart: Press Enter prompt
    WaitingRestart --> Resetting: Enter key pressed

    Resetting --> CleanupMemory: Clear intervals
    CleanupMemory --> ClearEvents: Remove listeners
    ClearEvents --> InitializeGame: Fresh start
    InitializeGame --> Playing: New game begins

    note right of MessageDisplay
        Color-coded feedback:
        Green = Victory
        Red = Defeat
    end note

    note right of Resetting
        Complete state reset
        prevents memory leaks
    end note
```

Tetris là ví dụ hoàn hảo: khi các khối của bạn chạm đỉnh, bạn có thể bắt đầu một trò chơi mới ngay lập tức mà không cần điều hướng qua các menu phức tạp. Chúng ta sẽ xây dựng một hệ thống khởi động lại tương tự, giúp trạng thái trò chơi được đặt lại sạch sẽ và đưa người chơi trở lại hành động nhanh chóng.

✅ **Suy ngẫm**: Hãy nghĩ về các trò chơi bạn đã chơi. Trong điều kiện nào chúng kết thúc, và bạn được nhắc nhở khởi động lại như thế nào? Điều gì làm cho trải nghiệm khởi động lại trở nên mượt mà thay vì gây khó chịu?

## Những gì bạn sẽ xây dựng

Bạn sẽ triển khai các tính năng cuối cùng để biến dự án của mình thành một trải nghiệm trò chơi hoàn chỉnh. Những yếu tố này phân biệt các trò chơi được hoàn thiện với các nguyên mẫu cơ bản.

**Hôm nay chúng ta sẽ thêm:**

1. **Điều kiện chiến thắng**: Tiêu diệt tất cả kẻ thù và nhận được màn ăn mừng xứng đáng!
2. **Điều kiện thất bại**: Hết mạng sống và đối mặt với màn hình thất bại
3. **Cơ chế khởi động lại**: Nhấn Enter để chơi lại ngay - vì một trò chơi không bao giờ là đủ
4. **Quản lý trạng thái**: Mỗi lần đều bắt đầu lại từ đầu - không còn kẻ thù sót lại hay lỗi kỳ lạ từ trò chơi trước

## Bắt đầu

Hãy chuẩn bị môi trường phát triển của bạn. Bạn nên có tất cả các tệp trò chơi không gian từ các bài học trước.

**Dự án của bạn nên trông giống như thế này:**

```bash
-| assets
  -| enemyShip.png
  -| player.png
  -| laserRed.png
  -| life.png
-| index.html
-| app.js
-| package.json
```

**Khởi động máy chủ phát triển của bạn:**

```bash
cd your-work
npm start
```


Tắt xác thực hai bước trong phần cài đặt bảo mật của tài khoản.