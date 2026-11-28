# Tái lập timeout của Detector trên v1b

Ngày 25/11/2026 chạy tuần tự hai checkout lịch sử trên cùng 28 ca dev v1b. Manifest SHA-256 `679d4eb39e85efa0d50aa371cf2ad561dd79a4f3448365ae5c92f4c0245f976d`. Hai lượt dùng Qwen3 4B Instruct 2507 làm Detector, Qwen2.5 Coder 1.5B làm Verifier, seed 42, nhiệt độ 0, timeout 90 giây mỗi request và 300 giây mỗi ca. Node v24.13.0, Ollama 0.40.15. Tuần 05 chạy commit `46a2d3d4` và giữ đúng runner lịch sử có gắn seed và tên đầu vào trung tính. A tuần 06 dùng commit `f7fb6109`.

- **Tuần 05** hoàn tất 28/28 ca, 0 timeout ở Detector, độ trễ ca trung vị 20,4 giây. Có 52 request Detector, trung vị 13,5 giây. Số token đầu ra trung vị ở request Detector phản hồi thành công là 96.
- **A tuần 06** hoàn tất bình thường 17/28 ca, 11 timeout ở Detector, độ trễ ca trung vị 69,0 giây. Có 28 request Detector, trung vị 64,8 giây. Số token đầu ra trung vị ở request Detector phản hồi thành công là 519.
- Cả 11 ca timeout khớp ID với lượt lịch sử. Giá trị VRAM lớn nhất được lấy mẫu từ Ollama cho một model là 2.300.103.884 byte ở cả hai lượt. Đây là mẫu từ dịch vụ local, không phải mức đỉnh toàn GPU.
- Cả hai lượt có TP/FP/TN/FN là 0/0/14/14, Recall và F1 bằng 0, FPR bằng 0, Precision không xác định. Tuần 05 trả Cần xem xét ở 8 ca, A tuần 06 ở 11 ca.

Hai checkout khác nhau ở nhiều điểm xử lý. Số token đầu ra và độ trễ cho thấy cần kiểm tra cấu trúc phản hồi của Detector, nhưng số liệu trên chưa tách được nguyên nhân.

Lượt thăm dò ghép cặp yêu cầu viết ngắn trường `analysis`, giữ nguyên schema, model, tài liệu và timeout. Trên một request ca B, thời gian giảm từ 86,6 xuống 63,5 giây và token đầu ra từ 766 xuống 616. Trên một request ca M, cả hai biến thể đều timeout ở 90 giây. Hai ca được chọn vì đã timeout trong lượt A. Kết quả chỉ mô tả request replay và không kiểm tra Verifier. Giữ hai cấu hình lịch sử đã khóa cho v2. [Dữ liệu thăm dò](../../../../lab/results/runs/week07-v1b-reproduction-20261125-152609/replay-concise-analysis.jsonl)

[Cấu hình và lệnh tái lập](../../../../lab/results/runs/week07-v1b-reproduction-20261125-152609/preflight.json) · [Số liệu lượt mới](../../../../lab/results/runs/week07-v1b-reproduction-20261125-152609/comparison.json) · [Log tuần 05](../../../../lab/results/runs/week07-v1b-reproduction-20261125-152609/week05.log) · [Log A tuần 06](../../../../lab/results/runs/week07-v1b-reproduction-20261125-152609/week06-A.log)
