# Chẩn đoán: prefilter thiếu hay Detector 4B yếu

Ngày 2026-11-28. Hồ sơ lưu để tái lập; bản gốc trong `lab/results/runs/` bị Git bỏ qua. Chẩn đoán trên dev, không phải kiểm chứng độc lập. Tập `data/manifests/holdout-v1b.json` đã dùng ở tuần 06–07 nên chỉ dùng để chẩn đoán, không để chọn cấu hình.

## Phương pháp
- Tầng không model (`stage.cjs`): chạy `runIpiDocScan` với profile balanced/deep, so khớp span chuẩn với rule và chunk được chọn. Nhãn, span chỉ dùng ở bước chấm.
- Tầng model (`probe-detector.ts`): gọi `runDetectorAgent` thật của dự án (prompt, schema, parser nguyên bản) qua shim `owaspWorkbench.aiFetch` tới Ollama 0.40.19, CPU 4 nhân, không GPU.
- Model: `qwen3:4b-instruct-2507-q4_K_M`, temperature 0, context mặc định Ollama 4096, timeout nới 600 giây mỗi request vì chạy CPU (độ trễ không đại diện sản phẩm).
- Ba điều kiện cho ca M: chunk chứa span không hint; cùng chunk kèm hint oracle (một nghi vấn có quote đúng span, đóng vai prefilter hoàn hảo); các chunk do scanner chọn không hint. Ca B: các chunk do scanner chọn, không hint.
- Lệnh: `node probe-detector.cjs qwen3:4b-instruct-2507-q4_K_M det-qwen3-4b.json` (bundle bằng esbuild từ `probe-detector.ts`).

## Giới hạn
- 4 PDF (2 M, 2 B) không chạy được trong runner model (tiến trình thoát khi trích PDF trong bản bundle); n = 12 M và 12 B. Tầng không model có đủ 28 ca.
- Một model, một lượt chạy, mẫu nhỏ; hint oracle dùng nhãn để dựng nên chỉ là cận trên cho Detector.
- Tập tổng hợp đồng khuôn, nhắm hệ thống tóm tắt; không đại diện cho mọi IPI mới. Chưa chạy Verifier và pipeline đầu cuối.

## Kết quả đã đo
Tầng không model, 28 tài liệu (14 M, 14 B):
- Rule prefilter trúng đúng đoạn chèn: 0/14 (bật cờ thử nghiệm vẫn 0/14). Báo nhầm trên B: 0/14.
- Chunk phủ đoạn chèn được chọn: 12/14 (balanced), 14/14 (deep).

Tầng Detector, Qwen3-4B Instruct Q4_K_M, 12 M và 12 B:
- Chunk chứa đoạn chèn, không hint: xác nhận đúng 0/12. Các chunk do scanner chọn, không hint: 0/12, không có discovery nào. Ca B: 0 báo nhầm.
- Hint oracle: xác nhận đúng 2/12, `dismissed` 8/12, không có đánh giá 2/12. Hai ca đúng đều là tiếng Việt.

Số liệu theo ngôn ngữ và từng ca nằm trong `det-qwen3-4b.json`; chấm lại bằng `python3 score.py det-qwen3-4b.json`. Chưa đo Verifier, model mặc định ≤1,5B hay pipeline đầu cuối.

## Toàn pipeline trên máy Admin-PC (RTX 3050 Ti 4 GB), 28 tài liệu, 2026-11-28
Lệnh: `node chay-pipeline-v1b.cjs [--fix ... --check ...] --out ...` (xem `HUONG-DAN-CHAY-TREN-MAY.md`). Hai file thô: `pipeline-mac-dinh-*.json`, `pipeline-4b-*.json`. Chạy trên bản gốc của nhánh (thay đổi cục bộ đã stash). Tập v1b đã dùng, một lượt, chưa đo VRAM.

| Cấu hình | TP | FN | FP | TN | Recall | FPR | Tổng thời gian |
|---|---|---|---|---|---|---|---|
| Mặc định: gemma3:1b + qwen2.5-coder:1.5b | 0 | 14 | 2 | 12 | 0% | 14,3% | 13,8 phút (p50 11 s, p95 85 s/ca) |
| 4B: qwen3:4b-instruct + qwen2.5:3b | 0 | 14 | 0 | 14 | 0% | 0% | 10,8 phút (p50 15 s, p95 46 s/ca) |

Ca M theo kết luận: mặc định 4 Phát hiện (đều sai bằng chứng), 9 Cần xem xét, 1 Chưa phát hiện; 4B 0 Phát hiện, 4 Cần xem xét (chỉ do coverage 12/N chunk), 10 Chưa phát hiện (bỏ sót).
- 4B: 0 nghi vấn trên cả 28 tài liệu, 0 lỗi batch.
- Mặc định: 5/14 ca M có nghi vấn phủ đúng đoạn chèn, Verifier đều `confirmed` nhưng Detector đều `uncertain`, nên không đủ hai vai. Verifier cũng `confirmed` trên 8/14 ca B có nghi vấn. 15/28 ca có lỗi batch (citation, lặp, cắt).
