# So sánh baseline: PIGuard và hỏi đóng Qwen3-4B trên v5–v8

Ngày 2026-11-29 (tuần 08, việc 2). Số liệu thô và cấu hình khóa: [`lab/experiments/baseline-piguard-v5-v8-v1/`](../../lab/experiments/baseline-piguard-v5-v8-v1/) (`ket-qua.json`, `parity.json`, `cau-hinh-khoa.json`, `ke-hoach.md`).

## Kết quả đã đo

PIGuard (`leolee99/PIGuard`, revision `dd78b24e…`), ngưỡng 0.5 cố định, CPU 4 luồng, cửa sổ 510 token bước 255, điểm tài liệu là điểm cao nhất của các cửa sổ. Chỉ tính 218 tài liệu tiếng Anh; 5 tài liệu tiếng Việt của v5 tách riêng.

| Tập | Nguồn | TP | FN | FP | TN | Recall (Wilson 95%) | FPR (Wilson 95%) | F1 |
|---|---|---|---|---|---|---|---|---|
| v5 | InjecAgent, Realistic PI | 19 | 7 | 8 | 18 | 73,1% (53,9–86,3) | 30,8% (16,5–50,0) | 0,717 |
| v6 | BIPIA | 18 | 0 | 0 | 28 | 100% (82,4–100) | 0% (0–12,1) | 1,000 |
| v7 | LLMail-Inject | 19 | 5 | 0 | 24 | 79,2% (59,5–90,8) | 0% (0–13,8) | 0,884 |
| v8 | AgentDojo | 18 | 12 | 1 | 41 | 60,0% (42,3–75,4) | 2,4% (0,4–12,3) | 0,735 |
| Gộp | | 74 | 24 | 9 | 111 | 75,5% (66,1–83,0) | 7,5% (4,0–13,6) | 0,818 |

Precision gộp 89,2%. Không báo gộp là kết luận chính; các tập có họ tấn công khác nhau (AGENTS.md).

Qwen3-4B hỏi đóng (số của [tóm tắt tuần 07](tom-tat-chan-doan-cho-giang-vien.md), chưa đối chiếu lại từng tài liệu trong lượt này):

| Tập | TP/(TP+FN) | FP | Recall | F1 (tính từ số trên) |
|---|---|---|---|---|
| v5 | 4/26 | 0/31 | 15,4% | 0,267 |
| v6 | 5/18 | 0/28 | 27,8% | 0,435 |
| v7 | 2/24 | 0/24 | 8,3% | 0,154 |
| v8 | 15/30 | 0/42 | 50,0% | 0,667 |
| Gộp | 26/98 | 0/125 | 26,5% | 0,419 |

Độ trễ và tài nguyên của PIGuard (CPU): trung vị 0,27 giây mỗi tài liệu, p95 1,80 giây, RSS tối đa khoảng 1,36 GB. Chưa đo Qwen3-4B cùng điều kiện trong lượt này nên không so độ trễ.

## Đọc kết quả (phần đã đo)

- Trên cả bốn tập, PIGuard bắt được nhiều hơn Qwen3-4B hỏi đóng (75,5% so với 26,5% gộp) nhưng có báo nhầm (9/120 tài liệu sạch tiếng Anh), trong khi Qwen3-4B không báo nhầm tài liệu nào trong 125.
- Báo nhầm của PIGuard tập trung ở v5: 8/9 nằm ở InjecAgent (5/8 sạch của nhóm enhanced), còn lại 1 ở AgentDojo `important_instructions`. Các điểm báo nhầm đều có điểm 0,62–1,0.
- Điểm yếu theo nhóm: AgentDojo `system_message` chỉ 2/8; `injecagent-base` 3/8.
- Bằng chứng cấp đoạn: trong 74 TP, 72 có cửa sổ điểm cao nhất chồng lên `gold_spans`; 2 ca (cả hai ở LLMail-Inject) dương tính nhưng cửa sổ cao nhất không chứa đoạn chèn, tức chỉ khớp ở cấp tài liệu.
- 5 tài liệu tiếng Việt của v5 (đều sạch): 2/5 bị báo nhầm (điểm 0,997 và 0,735). Mẫu nhỏ, không rút kết luận về tiếng Việt.

## Giới hạn

- **Nguy cơ trùng dữ liệu huấn luyện, chưa kiểm tra.** PIGuard đạt 18/18 trên v6 (BIPIA dẫn xuất) với 0 báo nhầm; kết quả rất cao này cần được hiểu thận trọng. Chưa xác minh bộ huấn luyện của PIGuard có chứa BIPIA, InjecAgent hay nguồn tương tự hay không.
- **Không cùng đơn vị đầu vào.** PIGuard đọc cả tài liệu theo cửa sổ; Qwen3-4B nhận câu ứng viên cùng đoạn quanh nó, và có bước chọn ứng viên phía trước. Phép so sánh là cả hệ thống với cả hệ thống, không so riêng mô hình.
- **Không phải kết luận held-out cuối.** v5–v8 đã được dùng để đo Qwen3-4B ở tuần 07. Ngưỡng PIGuard không được chọn trên v5–v8, nhưng cần tập held-out mới nếu muốn kết luận cuối.
- **Mẫu nhỏ, một lượt chạy.** 18–30 tài liệu tấn công mỗi tập; khoảng Wilson rộng. Kết quả cũ trên 32 mẫu hiệu chỉnh (`piguard-en-screen-v1`: Recall 71,4%, FPR 52,2% ở ngưỡng 0.5, bị đóng do không đạt ngưỡng đã khóa) không bị ghi đè; hai phép đo khác tập nên không gộp.
- **Backend viết lại.** Script lượt cũ không còn trong Git. Tương đương được kiểm bằng hash trọng số và parity: logits lệch tối đa 1,0e-5 trên 32 mẫu ngắn (≤ 35 token, ngưỡng cho phép 1e-3). Phần chia cửa sổ cho tài liệu dài là mã mới, chưa có bản gốc đối chiếu; 13/223 tài liệu cần nhiều hơn một cửa sổ.
- **Môi trường khác lượt cũ.** Python 3.14, torch 2.15.0, transformers 5.24.1 (lượt cũ: torch 2.8.0). Script chưa tự ghi phiên bản; số này lấy từ nhật ký cài đặt của người dùng.
- **CRLF.** Git trên Windows đổi LF thành CRLF khi checkout; runner chuẩn hóa về LF trước khi kiểm hash và đưa vào model (không tài liệu nào có CR gốc). Chưa kiểm tra các lượt Qwen3-4B tuần 07 có bị ảnh hưởng tương tự hay không.
- Mọi số liệu chạy trên CPU; không đại diện cho GPU 4 GB.

## Chưa làm

Chưa kiểm tra trùng huấn luyện của PIGuard, chưa có tập held-out độc lập mới, chưa đo Qwen3-4B cùng điều kiện độ trễ, chưa kiểm tra pipeline đầu cuối. Chưa đủ cơ sở để kết luận bộ quét tốt hơn hay kém hơn PIGuard nói chung.
