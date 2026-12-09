# Xây dựng một trò chơi mẫu

## Tổng quan về bài tập

Bây giờ bạn đã thành thạo các điều kiện kết thúc trò chơi và chức năng khởi động lại trong trò chơi không gian của mình, đã đến lúc áp dụng những khái niệm này vào một trải nghiệm trò chơi hoàn toàn mới. Bạn sẽ thiết kế và xây dựng trò chơi của riêng mình, thể hiện các mẫu điều kiện kết thúc khác nhau và cơ chế khởi động lại.

Bài tập này thách thức bạn suy nghĩ sáng tạo về thiết kế trò chơi trong khi thực hành các kỹ năng kỹ thuật đã học. Bạn sẽ khám phá các kịch bản chiến thắng và thất bại khác nhau, triển khai sự tiến triển của người chơi và tạo ra trải nghiệm khởi động lại hấp dẫn.

## Yêu cầu dự án

### Các tính năng cốt lõi của trò chơi

Trò chơi của bạn phải bao gồm các yếu tố thiết yếu sau:

**Đa dạng điều kiện kết thúc**: Triển khai ít nhất hai cách khác nhau để trò chơi kết thúc:
- **Chiến thắng dựa trên điểm số**: Người chơi đạt được điểm mục tiêu hoặc thu thập các vật phẩm cụ thể
- **Thất bại dựa trên mạng sống**: Người chơi mất hết mạng sống hoặc điểm sức khỏe
- **Hoàn thành mục tiêu**: Đánh bại tất cả kẻ thù, thu thập các vật phẩm cụ thể hoặc đạt được các mục tiêu
- **Dựa trên thời gian**: Trò chơi kết thúc sau một khoảng thời gian nhất định hoặc khi đồng hồ đếm ngược về 0

**Chức năng khởi động lại**: 
- **Xóa trạng thái trò chơi**: Loại bỏ tất cả các đối tượng trò chơi trước đó và đặt lại các biến
- **Khởi tạo lại hệ thống**: Bắt đầu lại với các chỉ số người chơi, kẻ thù và mục tiêu mới
- **Điều khiển thân thiện với người dùng**: Cung cấp hướng dẫn rõ ràng để khởi động lại trò chơi

**Phản hồi từ người chơi**:
- **Thông báo chiến thắng**: Chúc mừng thành tích của người chơi với phản hồi tích cực
- **Thông báo thất bại**: Cung cấp thông điệp khích lệ để thúc đẩy chơi lại
- **Chỉ báo tiến trình**: Hiển thị điểm số hiện tại, mạng sống hoặc trạng thái mục tiêu

### Ý tưởng và cảm hứng cho trò chơi

Chọn một trong những ý tưởng trò chơi sau hoặc tự tạo ý tưởng của riêng bạn:

#### 1. Trò chơi phiêu lưu trên console
Tạo một trò chơi phiêu lưu dựa trên văn bản với cơ chế chiến đấu:

```
Hero> Strikes with broadsword - orc takes 3p damage
Orc> Hits with club - hero takes 2p damage  
Hero> Kicks - orc takes 1p damage
Game> Orc is defeated - Hero collects 2 coins
Game> ****No more monsters, you have conquered the evil fortress****
```

**Các tính năng chính cần triển khai:**
- **Chiến đấu theo lượt** với các tùy chọn tấn công khác nhau
- **Điểm sức khỏe** cho cả người chơi và kẻ thù
- **Hệ thống kho đồ** để thu thập tiền xu hoặc vật phẩm
- **Nhiều loại kẻ thù** với độ khó khác nhau
- **Điều kiện chiến thắng** khi tất cả kẻ thù bị đánh bại

#### 2. Trò chơi thu thập
- **Mục tiêu**: Thu thập các vật phẩm cụ thể trong khi tránh chướng ngại vật
- **Điều kiện kết thúc**: Đạt số lượng thu thập mục tiêu hoặc mất hết mạng sống
- **Tiến trình**: Các vật phẩm trở nên khó thu thập hơn khi trò chơi tiếp tục

#### 3. Trò chơi giải đố
- **Mục tiêu**: Giải các câu đố ngày càng khó
- **Điều kiện kết thúc**: Hoàn thành tất cả các cấp độ hoặc hết lượt/thời gian
- **Khởi động lại**: Đặt lại về cấp độ đầu tiên với tiến trình được xóa

#### 4. Trò chơi phòng thủ
- **Mục tiêu**: Bảo vệ căn cứ của bạn khỏi các đợt tấn công của kẻ thù
- **Điều kiện kết thúc**: Sống sót qua tất cả các đợt (chiến thắng) hoặc căn cứ bị phá hủy (thất bại)
- **Tiến trình**: Các đợt tấn công của kẻ thù tăng độ khó và số lượng

## Hướng dẫn triển khai

### Bắt đầu
