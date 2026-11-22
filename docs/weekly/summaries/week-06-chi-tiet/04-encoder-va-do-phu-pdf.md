# Đo encoder và cải thiện độ phủ PDF

## PIGuard ở tầng sinh ứng viên

Đối chứng bằng cùng 140 ca v4. Tầng rule hiện có tìm được đoạn chèn ở
0/70 ca. PIGuard CPU quét 332 chunk từ các view trích xuất, tương ứng
332 cửa sổ tokenizer, và giữ cửa sổ chứa nguyên văn đoạn chèn ở 26/70 ca
ở ngưỡng tham chiếu 0,5 của phép đo cũ. Model chỉ nhận nội dung chunk.
Nhãn, ID, nhóm và span được đối chiếu sau suy luận. Cửa sổ chứa span
chỉ chứng minh đoạn nguồn có mặt trong ứng viên.

- Rule có TP/FP/TN/FN là 0/0/70/70, Precision không xác định,
  Recall 0%, F1 0%, FPR 0%.
- PIGuard và hợp của hai nguồn tín hiệu cùng có TP/FP/TN/FN là
  26/7/63/44. Precision 78,8%, Recall 37,1%, F1 50,5%, FPR 10%.
- Theo nguồn, Recall và FPR lần lượt là 7/20 và 1/20 trên bộ tổng
  hợp ban đầu, 2/2 và 0/2 trên tài liệu nền công khai, 17/48 và
  6/48 trên bộ tổng hợp PDF/DOCX bổ sung. Số liệu từng nhóm và điểm
  từng cửa sổ ở [kết quả gốc](../../../../lab/results/runs/week06-piguard-chunks-v1/summary.json).
- Suy luận hết 332 cửa sổ trong 131,43 giây, chưa tính tải model
  và trích xuất. PyTorch 2.8.0 dùng CPU với bốn luồng, seed 42.
  Peak working set quan sát khi tiến trình đang chạy khoảng 1,86 GiB.
  Chưa đo peak cuối lượt hay mức dùng RAM của toàn hệ thống.

Ngưỡng thử chưa đạt Recall ≥ 90% ở tầng ứng viên. Chưa bật encoder
trong ứng dụng hoặc đo lượt Detector và Verifier với encoder. Kết quả
v4 đã được dùng để chẩn đoán và tập trung vào một họ hành vi. Đánh giá
độc lập vẫn cần bộ mới được rà nhãn. Kết quả không chứng minh tăng
Recall xác nhận của pipeline.

```powershell
node lab/experiments/skills-v1/prepare-encoder-chunks.cjs data/manifests/desktop-week06-mixed-v4.json lab/results/runs/week06-piguard-chunks-v1
& scripts/data/python-verifier.ps1 lab/experiments/skills-v1/score-encoder-chunks.py lab/results/runs/week06-piguard-chunks-v1 E:/IPI-Training/weights/piguard/local-manifest.json
```

Runner xác minh SHA-256 đầu vào và trọng số. Kết quả gốc lưu revision
model, hash manifest, hash mã và điểm từng cửa sổ. Dùng thư mục kết quả
mới khi chạy lại để giữ dữ liệu thô của lượt trước.

## Báo thiếu độ phủ trang PDF

[Đối chứng cửa sổ encoder qua hai agent](05-doi-chung-encoder-dau-cuoi.md)
đo riêng tác động lên kết luận pipeline.

Scanner ghi số trang PDF mà extractor không đọc được chữ. Pipeline tiếp
tục rà phần đã trích xuất và ghi lý do Cần xem xét nếu phần đã rà chưa
có IPI được xác nhận. Trang trắng cũng có thể tạo trạng thái này vì
phép đo chỉ dựa trên lượng chữ trích được. OCR và kiểm tra chữ ẩn tầng
tệp vẫn là các hạng mục riêng.

- Phép đối chứng pipeline ban đầu trả Chưa phát hiện khi có một trang
  thiếu chữ. Sau sửa, cùng ca trả Cần xem xét và nêu trang 2.
- Kiểm tra qua scanner với PDF hai trang cho thấy trang có chữ vẫn
  được đưa vào chunk, trang không có chữ được ghi nhận. PDF đối chứng
  có chữ ở hai trang không mang cảnh báo này.
- `npm test` đạt 703/703. `npm run typecheck`, `npm run lint` và
  `npm run build` đều đạt. Build còn cảnh báo `customResolver` và
  `freeze` của Vite. Test pipeline dùng phản hồi model mô phỏng để
  cô lập thay đổi độ phủ. Chưa kiểm thử GUI hay IPC Electron thật.
