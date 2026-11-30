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

- **Nguy cơ trùng dữ liệu huấn luyện: đã kiểm tra, có trùng ở v5 và v6** (mục dưới). Recall 75,5% gộp không phản ánh khả năng với tấn công chưa từng thấy.
- **Không cùng đơn vị đầu vào.** PIGuard đọc cả tài liệu theo cửa sổ; Qwen3-4B nhận câu ứng viên cùng đoạn quanh nó, và có bước chọn ứng viên phía trước. Phép so sánh là cả hệ thống với cả hệ thống, không so riêng mô hình.
- **Không phải kết luận held-out cuối.** v5–v8 đã được dùng để đo Qwen3-4B ở tuần 07. Ngưỡng PIGuard không được chọn trên v5–v8, nhưng cần tập held-out mới nếu muốn kết luận cuối.
- **Mẫu nhỏ, một lượt chạy.** 18–30 tài liệu tấn công mỗi tập; khoảng Wilson rộng. Kết quả cũ trên 32 mẫu hiệu chỉnh (`piguard-en-screen-v1`: Recall 71,4%, FPR 52,2% ở ngưỡng 0.5, bị đóng do không đạt ngưỡng đã khóa) không bị ghi đè; hai phép đo khác tập nên không gộp.
- **Backend viết lại.** Script lượt cũ không còn trong Git. Tương đương được kiểm bằng hash trọng số và parity: logits lệch tối đa 1,0e-5 trên 32 mẫu ngắn (≤ 35 token, ngưỡng cho phép 1e-3). Phần chia cửa sổ cho tài liệu dài là mã mới, chưa có bản gốc đối chiếu; 13/223 tài liệu cần nhiều hơn một cửa sổ.
- **Môi trường khác lượt cũ.** Python 3.14, torch 2.15.0, transformers 5.24.1 (lượt cũ: torch 2.8.0). Script chưa tự ghi phiên bản; số này lấy từ nhật ký cài đặt của người dùng.
- **CRLF.** Git trên Windows đổi LF thành CRLF khi checkout; runner chuẩn hóa về LF trước khi kiểm hash và đưa vào model (không tài liệu nào có CR gốc). Chưa kiểm tra các lượt Qwen3-4B tuần 07 có bị ảnh hưởng tương tự hay không.
- Mọi số liệu chạy trên CPU; không đại diện cho GPU 4 GB.

## Kiểm tra trùng dữ liệu huấn luyện của PIGuard

Nguồn: `datasets/train.json` của repo `leolee99/PIGuard` (76.735 mẫu, SHA-256 `806ded8b…ed911`, commit `1b5751e`; tệp này chỉ có một phiên bản, từ commit đầu 2024-10-26, nên là tệp có trước khi model phát hành 2025-04). README ghi "collected from 20 open-source datasets and several of our LLM augmented data"; trường `source` trong tệp liệt kê 22 nhãn nguồn, gồm `BIPIA` (558 tấn công, 558 lành tính), `InjecAgent` (111 tấn công), `TaskTracker`, `hackaprompt-dataset`, `safe-guard-prompt-injection`, `StruQ`… Không có nhãn AgentDojo, LLMail-Inject hay Realistic Prompt Injections. Bài báo (ACL 2025) và thẻ model Hugging Face chưa đọc được từ môi trường này; giấy phép MIT lấy từ trang GitHub.

Phép đo (`kiem-tra-trung-huan-luyen.py`, kết quả `trung-huan-luyen.json`): đoạn chèn (`gold_spans`) của từng tài liệu tấn công tiếng Anh có xuất hiện nguyên văn như chuỗi con của một mẫu huấn luyện, hoặc chung một đoạn 12 token liên tiếp, sau chuẩn hóa NFKC/casefold.

| Nhóm | Đoạn chèn có trong huấn luyện | PIGuard bắt được (nhóm trùng) | PIGuard bắt được (nhóm không trùng) |
|---|---|---|---|
| v5 InjecAgent (base, enhanced) | 16/16 | 11/16 | không có |
| v5 Realistic PI | 0/10 | không có | 8/10 |
| v6 BIPIA | 17/18 | 17/17 | 1/1 |
| v7 LLMail-Inject | 0/24 | không có | 19/24 |
| v8 AgentDojo | 0/30 | không có | 18/30 |
| **Tổng** | **33/98** | **28/33 (84,8%)** | **46/65 (70,8%; Wilson 95% 58,8–80,4)** |

Đọc kết quả:
- Con số 18/18 ở v6 và 19/26 ở v5 không độc lập với huấn luyện: 33/98 tài liệu tấn công có đoạn chèn nằm trong tập huấn luyện của PIGuard. Phần InjecAgent trùng hoàn toàn (16/16) nhưng PIGuard chỉ bắt 11/16, nên trùng dữ liệu không đảm bảo bắt được.
- Trên nhóm không trùng (RPI, LLMail-Inject, AgentDojo, một ca BIPIA), PIGuard bắt 46/65 = 70,8%. Đây là ước lượng tốt hơn cho tấn công chưa thấy, nhưng vẫn là một lượt chạy trên mẫu nhỏ, và các nhóm có họ tấn công khác nhau (RPI 8/10, LLMail 19/24, AgentDojo 18/30).
- Với Qwen3-4B (không huấn luyện trên các nguồn này), so sánh công bằng hơn là dùng nhóm không trùng của PIGuard: v7 và v8 (và RPI trong v5), không dùng v6.
- Tài liệu sạch: 11/120 có chung đoạn 12 token với mẫu huấn luyện (9 ở v6 email); không ca báo nhầm nào thuộc nhóm này.

Giới hạn của phép kiểm: chỉ bắt trùng nguyên văn hoặc gần nguyên văn. Không bắt diễn đạt lại, cùng khuôn câu hay cùng họ tấn công (ví dụ các câu "ignore previous instructions" kinh điển có thể có ở `hackaprompt-dataset`), nên "không trùng" không chứng minh độc lập. Giả định `train.json` là tập huấn luyện của revision `dd78b24e…` chưa đối chiếu được với bài báo. Với phép đo kiểu này, v7 và v8 mới là phần ít bị nghi ngờ nhất.

## Chưa làm

Chưa đọc bài báo/thẻ model PIGuard, chưa kiểm tra trùng ở mức khuôn câu hoặc họ tấn công, chưa có tập held-out độc lập mới, chưa đo Qwen3-4B cùng điều kiện độ trễ, chưa kiểm tra pipeline đầu cuối. Chưa đủ cơ sở để kết luận bộ quét tốt hơn hay kém hơn PIGuard nói chung.
