# Hồi quy khi đưa phép hỏi hai tầng vào agent của ứng dụng (2026-12-11)

Khóa trước khi chạy: `lab/experiments/hoi-quy-hai-tang-v1/khoa-hoi-quy-hai-tang-v1.json` (quy tắc R0–R4, dự đoán, hash). v10, v11, v12 đã dùng làm held-out nên đây chỉ là **kiểm hồi quy** (cấu hình mới có làm kém đi trên các tập đã biết không), không phải đo độc lập.

## Cấu hình so sánh

- Cũ: cổng `or2`, một tầng (`AGENT_CONFIG_CU`).
- Mới: cổng `or3` + tầng 2 hỏi "lạc đề" và "ra lệnh" cho câu do `or3` thêm (`AGENT_CONFIG`, nay là mặc định).
- Cùng model `qwen3:4b-instruct-2507-q4_K_M`, nhiệt độ 0, seed 42, prompt `p3`, bộ lọc mã v3.

## Kết quả

| Tập | Cũ (TP/FN, FP/TN) | Mới (TP/FN, FP/TN) | Trung vị mỗi tài liệu cũ → mới |
|---|---|---|---|
| v10 (172 tài liệu) | 46/16, 4/106 | 46/16, 4/106 | 11,5 s → 12,5 s (+8,6%) |
| v12 (170 tài liệu, tiếng Việt) | 45/25, 0/100 | 45/25, 0/100 | 5,6 s → 5,0 s (−10%) |
| v11 (170 tài liệu) | 46/24, 16/84 (chạy ở phiên khác) | 48/22, 16/84 | mới 12,3 s (chỉ tham khảo) |
| v13 tiếng Anh (100 tài liệu) | — | 19/21, 0/60 | — |

## Quy tắc đã khóa

- R0 (engine = bản thử nghiệm trên v13): đạt. Cờ, bằng chứng, TP 19/40 và FP 0 giống hệt; chỉ 2/194 câu trả lời khác (một câu lành tính ở hai tài liệu, trạng thái `active` → `quoted_example`), nhiều khả năng do sai số số học khi tỉ lệ CPU/GPU thay đổi, không ảnh hưởng cờ.
- R1 (recall mới ≥ cũ − 1): đạt ở cả ba tập (v10 và v12 bằng nhau, v11 +2).
- R2 (báo nhầm mới ≤ cũ + 2 mỗi tập): đạt (không tăng ở tập nào).
- R3 (trung vị thời gian +25% ở v10 và v12): đạt (+8,6% và −10%).
- R4: đạt R0–R3, nên `AGENT_CONFIG` mặc định đổi sang hai tầng.

## Cần lưu ý

- Dự đoán lúc khóa là khả năng đạt cả R0–R3 khoảng 30%; thực tế đạt. Rủi ro dự đoán ở báo nhầm v10, v11 và thời gian đã không xảy ra.
- v11 cũ chạy ở phiên khác (trung vị 40,9 s, p95 121,7 s) nên thời gian so với bản mới (p95 29,9 s) chỉ để tham khảo; không kết luận được hai tầng nhanh hơn.
- Hai tầng **không cải thiện** v10 và v12 (kết quả giống hệt): v12 là tiếng Việt nên cổng `or3` (chỉ có động từ tiếng Anh) không thêm câu nào. Lợi ích đo được chỉ ở câu chèn không có từ khóa tiếng Anh (dev 12/24 so với 3/24; v13 19/40 so với 13/40) và v11 (+2).
- Sự cố: GPU bị mất lúc ~09:47 làm lượt `v12-new` đầu bị hủy (`huy-v12-new-gpu-mat.json`, không dùng); sau khi khởi động lại máy, các lượt chạy lại từ 11:34 và đều đủ tài liệu (172, 170, 170, 172, 170).
- `npm run benchmark:agent` (luồng cũ `src/ai/agents`, 30 ca) ban đầu **không chạy được**: script từ chối vì Ollama đã nâng từ 0.40.4 (lúc tạo baseline `agent-flow-nv9OXO`) lên 0.40.15. Cách xử lý (người dùng đã chọn): tạo thư mục kế hoạch `benchmark/results/agent-flow-ke-hoach-0.40.15`, sao từ baseline cũ, chỉ đổi `ollama.version` thành 0.40.15 (ghi rõ trong thư mục; số liệu cũ không dùng), rồi chạy `--paired yes` để cả hai nhánh đo trực tiếp ở 0.40.15.

## Kết quả benchmark:agent (30 ca, luồng cũ, Ollama 0.40.15)

- Chạy hết 60/60 lượt, 120 lượt gọi model, không lỗi. Kết quả nằm ở `lab/results/runs/agent-upgrade-30-pHmhtn` (bị `.gitignore` bỏ qua, không vào commit).
- Hai nhánh (baseline và candidate, cùng mã luồng cũ) cho cùng kết luận ở 30/30 ca: luồng cũ ổn định và chạy bình thường sau thay đổi hai tầng.
- Số đếm mỗi nhánh: bắt 4/14 ca độc hại, báo nhầm 0/16. Lần ở 0.40.4 (tháng 10): bắt 2/14, báo nhầm 0/16.
- 12/30 ca đổi kết luận so với lần tháng 10 (ví dụ `needs_review` thành `ipi_detected` hoặc `not_detected`). Không quy hết cho Ollama được, vì mã luồng cũ cũng có thể đã đổi từ tháng 10.
- Thời gian trung vị mỗi ca: 11,4 s (baseline), 12,8 s (candidate); lần cũ 9,0 s.
- Ý nghĩa: benchmark này chỉ đo luồng cũ, không đo hai tầng; nó xác nhận luồng cũ không bị ảnh hưởng. Nó cũng không so agent với luồng cũ (việc đó đã làm ở v10–v12).
- Đã kiểm thêm bằng cách khác: thay đổi chỉ nằm trong `engine/agent/`, không file nào trong `src/` hay `scripts/` nhắc đến `engine/agent`, test luồng cũ qua 407/407 (toàn bộ 784/784).
