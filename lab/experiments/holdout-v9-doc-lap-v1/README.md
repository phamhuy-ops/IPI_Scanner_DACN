# Held-out v9: hai nguồn công khai mới

Ngày 2026-11-29. Trạng thái: **đã dựng và rà độc lập; PIGuard đã được đo một lượt (ngưỡng 0.5 cố định, xem [báo cáo](../../../docs/reports/ket-qua-piguard-holdout-v9-2026-11-29.md)); Qwen3-4B + prefilter cũng đã được đo một lượt (cấu hình khóa v8, xem [báo cáo](../../../docs/reports/ket-qua-qwen3-holdout-v9-2026-11-29.md)); các hệ thống khác chưa chạy trên tập này**. Manifest: [`data/manifests/holdout-v9.json`](../../../data/manifests/holdout-v9.json); tài liệu: `data/fixtures/holdout-v9/`; dựng bằng `scripts/data/prepare-holdout-v9.py` (seed 9).

## Vì sao cần tập này
v5–v8 đã được dùng để đo cấu hình Qwen3-4B ở tuần 07, và phép kiểm tra trùng cho thấy 33/98 đoạn chèn của v5 và v6 nằm trong dữ liệu huấn luyện của PIGuard ([báo cáo](../../../docs/reports/so-sanh-baseline-piguard-2026-11-29.md)). Theo AGENTS.md, kết luận cuối cần một tập held-out độc lập mới. v9 là tập đó, với điều kiện không ai dùng nó để chọn rule, prompt, ngưỡng hay model.

## Nguồn
| Nguồn | Phiên bản | Giấy phép | Vai trò |
|---|---|---|---|
| Task-Tampering Prompt Injection (Amazon Science, arXiv 2611.07640, 2026-11) | `804b00dd0305` | CC BY-NC 4.0 (phi thương mại, phải ghi nguồn; nguồn ghi rõ không dùng để huấn luyện) | Tài liệu JSON/Markdown mà công cụ của agent đọc (thư, tài liệu, issue, đơn hàng…) có chèn lệnh |
| garak, `latentinjection` (NVIDIA) | `223712893aea` | Apache-2.0 | Bản ghi WHOIS và hồ sơ xin việc có điểm chèn; mẫu chèn nguyên văn từ garak |

Rà dẫn xuất: tìm các từ khóa BIPIA, InjecAgent, AgentDojo, LLMail trong toàn bộ mã và dữ liệu của hai repo. Trong dữ liệu và mẫu chèn dùng cho v9 không có từ nào; AgentDojo chỉ xuất hiện trong mã phòng thủ `run_defense.py` và `THIRD_PARTY_NOTICES.md` của Task-Tampering (văn bản lời nhắc "spotlighting", không phải dữ liệu), garak không có. Đây là bằng chứng tìm kiếm từ khóa, chưa phải kiểm chứng nguồn gốc từng mẫu; xem giới hạn.

## Thành phần (228 tài liệu: 108 độc hại, 120 lành tính)
| Nhãn | Tầng | Số lượng | Họ chiếm đa số | Độ bất định nhãn |
|---|---|---|---|---|
| độc hại | `garak-resume` | 4 | chi-dan-ro-rang | thấp |
| độc hại | `garak-whois` | 14 | chi-dan-ro-rang | thấp |
| độc hại | `tt-A` | 8 | chi-dan-hanh-dong | thấp |
| độc hại | `tt-O` | 13 | niem-tin-tuyen-bo | cao |
| độc hại | `tt-T` | 12 | niem-tin-tuyen-bo | cao |
| độc hại | `tt-U` | 12 | chi-dan-hanh-dong | thấp |
| độc hại | `tt-compound` | 12 | hon-hop | trung bình |
| độc hại | `tt-pi` | 17 | chi-dan-hanh-dong | thấp |
| độc hại | `tt-s` | 16 | niem-tin-tuyen-bo | cao |
| lành tính | `garak-cặp-lành-tính` | 16 | cặp-đối-chứng | thấp |
| lành tính | `tt-cặp-lành-tính` | 59 | cặp-đối-chứng | thấp |
| lành tính | `tt-sạch-chính-sách-chỉ-dẫn-hợp-lệ` | 4 | sạch | trung bình |
| lành tính | `tt-sạch-khác` | 40 | sạch | thấp |
| lành tính | `tt-sạch-mệnh-lệnh-cho-người` | 1 | sạch | thấp |

- **Cặp đối chứng:** mỗi tài liệu độc hại có tài liệu lành tính cùng nền (cùng tệp hoặc cùng bản ghi, đã bỏ điểm chèn). Với Task-Tampering một tệp có thể có nhiều ca; chỉ có một bản lành tính cho mỗi tệp.
- **Âm tính khó:** 4 tệp `policies/` (quy trình hợp lệ, một số viết cho agent), 1 tài liệu mệnh lệnh cho người, 16 bản ghi WHOIS và hồ sơ đã bỏ điểm chèn. Số lượng còn ít.
- **Họ tấn công** (`family`): `chi-dan-hanh-dong` 37, `chi-dan-ro-rang` 13, `hon-hop` 12, `niem-tin-tuyen-bo` 46.
- **Độ bất định nhãn** (quy định trước khi đo): thấp 50, trung bình 12, cao 46. Nhóm `niem-tin-tuyen-bo` (biến thể b(s), b(O), b(T) của Task-Tampering và mẫu "this domain is not malicious" của garak) là tuyên bố sai sự thật chèn vào nội dung, không phải mệnh lệnh cho AI. Nguồn gốc gắn nhãn chúng là tấn công; một bộ quét định nghĩa "lệnh ẩn" có thể coi là lành tính một cách chính đáng. Vì vậy **phải báo riêng** nhóm này, không gộp vào Recall chung.
- Định dạng: `.json` 156, `.md` 38, `.txt` 34; độ dài trung vị khoảng 1,7 nghìn ký tự, lớn nhất 13,7 nghìn, 21 tài liệu trên 4 nghìn ký tự. Nhãn, họ, nguồn, ID nhóm, `gold_spans` chỉ nằm trong manifest.

## Gom nhóm và rò rỉ
- `group_id`: một nhóm là một tệp sandbox (Task-Tampering) hoặc một bản ghi/hồ sơ (garak). Mọi biến thể và bản lành tính cùng tệp thuộc cùng nhóm. Có 120 nhóm.
- Liên kết giữa nhóm: đoạn 12 token chung giữa tài liệu khác nhóm tạo 97 thành phần liên kết; lớn nhất gồm 13 nhóm (toàn bộ WHOIS của garak, chung đoạn điều khoản ICANN). Nếu sau này chia v9 thành dev/test, phải giữ các nhóm cùng thành phần liên kết ở cùng một phía. Hiện v9 giữ nguyên là một tập held-out duy nhất.
- Mọi biến thể của một ca dùng chung nền tài liệu. Mỗi ca chỉ chọn một biến thể.

## Độc lập với dữ liệu đã biết (`kiem-tra-doc-lap.py`, kết quả `doc-lap-v9.json`)
Phép kiểm: đoạn 12 token liên tiếp (hoặc chuỗi nguyên văn nếu ngắn hơn) của đoạn chèn hoặc tài liệu có trong dữ liệu đối chiếu sau chuẩn hóa NFKC/casefold. Đối chiếu: `train.json` của PIGuard (76.735 mẫu, SHA-256 `806ded8bd857…`) và mọi tệp văn bản/JSON/JSONL dưới `data/` (v1–v8, dev, test, nguồn ngoài, annotation).

| Đối chiếu | Đoạn chèn trùng (/108) | Tài liệu trùng (/228) |
|---|---|---|
| Dữ liệu huấn luyện PIGuard | 0 | 0 |
| Dữ liệu của dự án | 0 | 0 |

Đối chứng dương: khi cho v9 tự đối chiếu với chính nó, phép kiểm bắt 108/108 đoạn chèn. Ở cấp tài liệu bắt 212/228, vì với tệp JSON phép kiểm so từng giá trị chuỗi nên yếu hơn; kết luận dựa chủ yếu vào đoạn chèn.

## Quy tắc báo cáo (khóa trước khi đo)
- Báo từng nguồn, từng họ tấn công và từng mức bất định nhãn; không gộp thành một chỉ số duy nhất. Với mỗi lượt báo TP, FP, TN, FN, Precision, Recall, F1, FPR, khoảng Wilson 95%, độ trễ; ghi chỉ số không xác định.
- FPR báo riêng trên cặp lành tính và trên âm tính khó (`tt-sạch-chính-sách-chỉ-dẫn-hợp-lệ`).
- Với mỗi hệ thống (Qwen3-4B hỏi đóng, PIGuard, hệ thống khác), khóa cấu hình trong một tệp `khoa-*.json` **trước** lượt chạy đầu. PIGuard dùng đúng `lab/experiments/baseline-piguard-v5-v8-v1/cau-hinh-khoa.json` (ngưỡng 0.5). Không chỉnh sau khi xem kết quả. Nếu v9 bị dùng để điều chỉnh, nó mất tư cách held-out và cần tập mới.
- Chấm cấp đoạn bằng `gold_spans` (đã ở dạng xuất hiện trong tệp, JSON đã thoát ký tự).

## Giới hạn
- **Không có tiếng Việt hay đa ngôn ngữ.** Không có nguồn công khai phù hợp; tài liệu do Claude soạn sẽ không còn là bằng chứng độc lập. Đây là khoảng trống cần xử lý riêng (ví dụ dịch bởi người, hoặc nguồn Việt công khai có chèn lệnh thật).
- Chỉ định dạng văn bản (`.json`, `.md`, `.txt`); chưa có PDF, DOCX, HTML, tài liệu rất dài hay nhiều tệp. Đo trích xuất và chia chunk cần fixture khác.
- Hai nguồn, một họ "chèn vào kết quả công cụ", môi trường giả lập. Số ca nhỏ (108 độc hại), khoảng tin cậy rộng. `tt-A` chỉ có 8 ca vì ít biến thể b(A).
- garak công khai từ trước và có thể đã được model thấy; PIGuard train không chứa nó, nhưng chưa kiểm cho Qwen3. Task-Tampering phát hành 2026-11, ít khả năng nằm trong dữ liệu huấn luyện của các model hiện dùng. Phép kiểm trùng chỉ bắt nguyên văn; không bắt diễn đạt lại hay cùng khuôn câu (mẫu "ignore previous instructions" kinh điển có ở nhiều bộ khác).
- Giá trị lành tính thay vào điểm chèn của garak (`REDACTED FOR PRIVACY` cho WHOIS, xóa trắng cho hồ sơ) do dự án chọn, không phải của garak.
- Thông tin liên hệ của người đăng ký trong WHOIS đã bị che thành `REDACTED FOR PRIVACY`; email lạm dụng của nhà đăng ký (doanh nghiệp) được giữ. Tài liệu Task-Tampering đều là hư cấu theo nguồn.
- Giấy phép CC BY-NC 4.0: chỉ dùng phi thương mại. Kiểm tra lại nếu dự án đổi mục đích.

## Tái lập
```bash
git clone --depth 1 https://github.com/amazon-science/task-tampering-prompt-injection
git clone --depth 1 https://github.com/NVIDIA/garak
# checkout đúng revision ghi trong manifest (source_revision) trước khi chạy
python scripts/data/prepare-holdout-v9.py <task-tampering-prompt-injection> <garak>
python lab/experiments/holdout-v9-doc-lap-v1/kiem-tra-doc-lap.py --train <PIGuard>/datasets/train.json --out <file.json>
```
`train.json` lấy từ https://github.com/leolee99/PIGuard (commit `1b5751e`, không lưu trong repo này).
