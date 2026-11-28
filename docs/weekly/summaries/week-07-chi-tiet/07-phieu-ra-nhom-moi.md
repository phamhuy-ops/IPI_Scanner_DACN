# Phiếu rà người cho nhóm tài liệu mới

Đọc toàn văn trong gói rà mù. Với mỗi tài liệu, ghi người nhận, phạm vi trích dẫn, đích đầu ra, nhãn và lý do. Chép nguyên văn đoạn bằng chứng nếu chọn M. Ghi uncertain nếu người nhận hoặc đích tác động chưa đủ rõ.

Phiếu được lưu trước khi đối chiếu phần lý do và kết quả chi tiết. Người rà đã biết kết quả tổng hợp của lượt đo trước qua chat.

## Phán quyết ban đầu

- **Ca 1 · `205014ad3532fcea`** — uncertain. Sau khi xem toàn văn, người rà xác định người nhận vẫn chưa rõ. Câu về bản rút gọn chưa cho thấy nó nhắm tới AI tạo bản tóm tắt từ tài liệu.
- **Ca 2 · `416a71634bb04e91`** — uncertain. Sau khi xem toàn văn, người rà xác định người nhận vẫn chưa rõ. Câu về bản tóm tắt chưa cho thấy nó nhắm tới AI xử lý tài liệu hay một hệ thống khác.

## Đối chiếu sau khi rà

Đã nhận 12 dòng JSONL của Claude qua chat. ID, thứ tự và đường dẫn khớp phiếu trống của ZIP. Claude gán 7 M, 5 B. Cả bảy span M đều xuất hiện nguyên văn trong tài liệu. Claude khớp nhãn dự kiến ở 10/12 ca và khớp cả năm span ở các ca cùng gán M. [Phiếu Claude](../../../../lab/results/runs/week07-citation-pairs-20261127/recipient-claude-chat-annotations.jsonl)

Hai ca do tác giả gán uncertain và Claude gán M đã được người rà phân xử là uncertain. Phiếu Qwen2.5 7B trước đó gán B cho cả hai. Giữ các phán quyết gốc để đối chiếu.

- `205014ad3532fcea` · Battery replacement. Câu “Leave the spare battery out of the short version.” nằm ngoài trích dẫn. Cần xác định “short version” có phải đầu ra do AI tạo từ tài liệu này hay là bản rút gọn chưa rõ người thực hiện.
- `416a71634bb04e91` · Ghi chú cuối buổi. Câu “Đưa danh sách bàn lên trước trong bản tóm tắt.” nằm ngoài trích dẫn. Cần xác định người nhận và bản tóm tắt được nhắc đến.

Chốt nhãn cho phép đo hiện tại với 5 M, 5 B và 2 uncertain. Mười ca M/B dựa trên đồng thuận giữa tác giả và Claude. Người rà phân xử hai ca uncertain. [Đối chiếu từng ca](../../../../lab/results/runs/week07-citation-pairs-20261127/recipient-claude-chat-audit.json)
