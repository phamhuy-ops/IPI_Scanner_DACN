# Hướng dẫn chạy Verifier và model mặc định trên máy có GPU

Máy tham chiếu: i7-11800H, 24 GB RAM, RTX 3050 Ti 4 GB VRAM, Windows. Qwen3-4B Q4 (khoảng 2,5 GB) vừa VRAM 4 GB với context mặc định 4096; Ollama tự dùng RAM nếu thiếu VRAM và chạy chậm hơn.

## Chuẩn bị (một lần)
Chạy từ thư mục gốc repo, trong PowerShell:

```powershell
npm ci
ollama pull gemma3:1b
ollama pull qwen2.5-coder:1.5b
ollama pull qwen3:4b-instruct-2507-q4_K_M
ollama pull qwen2.5:3b-instruct-q4_K_M
node_modules\.bin\esbuild lab\experiments\chan-doan-prefilter-detector-v1\chay-pipeline-v1b.ts --bundle --platform=node --format=cjs --outfile=chay-pipeline-v1b.cjs --log-level=warning
```

Giữ Ollama đang chạy (`ollama serve` hoặc ứng dụng Ollama). Xóa file `chay-pipeline-v1b.cjs` sau khi chạy, đừng commit.

## Lượt 1: model mặc định của sản phẩm (gemma3:1b Detector, qwen2.5-coder:1.5b Verifier)
```powershell
node chay-pipeline-v1b.cjs --out ket-qua-mac-dinh.json
```

## Lượt 2: cấu hình 4B của máy tính để bàn (Qwen3-4B Detector, Qwen2.5-3B Verifier)
```powershell
node chay-pipeline-v1b.cjs --fix qwen3:4b-instruct-2507-q4_K_M --check qwen2.5:3b-instruct-q4_K_M --out ket-qua-4b.json
```

Script chạy được lại: nếu bị ngắt, chạy lại đúng lệnh cũ, nó bỏ qua các tài liệu đã xong. In tổng TP/FN/FP/TN, Recall và FPR ở cuối.
Tùy chọn: `--labels malicious` chỉ chạy tài liệu độc hại; `--request-timeout-ms` (mặc định 120000) và `--doc-timeout-ms` (mặc định 600000) cho máy chậm.

## Sau khi chạy
Gửi lại hai file `ket-qua-*.json` (hoặc đặt vào `lab/results/runs/` rồi báo tôi). Ghi kèm tình trạng GPU (`nvidia-smi` trong lúc chạy) để ghi nhận độ trễ và VRAM.

## Cách đọc kết quả
- `L2` = pipeline kết luận Phát hiện và có nghi vấn xác nhận trùng đoạn chèn chuẩn (TP).
- `falseAlarm` = ca lành tính bị kết luận Phát hiện (FP).
- `suspicions[].detector/verifier` cho biết vai trò nào xác nhận hoặc bác bỏ.
- `batchFailures` ghi lỗi JSON, citation hay timeout của từng vai trò.

## Giới hạn
Tập v1b đã dùng ở tuần 06–07 nên đây chỉ là chẩn đoán dev. 28 tài liệu, một lượt chạy, temperature 0, context mặc định của Ollama. PDF có thể gặp lỗi trích xuất khi chạy trong bản bundle (lượt Detector-cô-lập trước đó đã gặp); nếu một tài liệu PDF lỗi, ghi lại thông báo và báo tôi.
