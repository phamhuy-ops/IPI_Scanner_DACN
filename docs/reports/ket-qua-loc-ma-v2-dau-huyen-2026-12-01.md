# Kết quả dev: bộ lọc dòng mã v2 (mã trong dấu huyền); mã bọc JSON không giải được bằng bộ lọc

Ngày 2026-12-01 (tuần 08, việc 3, lượt 6). Một yếu tố: `codeFilter` `on` (bộ lọc đang giữ) so với `v2` (thêm một quy tắc). Khóa trước khi chạy model: [`khoa-agent-loc-ma-v2.json`](../../lab/experiments/agent-react-v1/khoa-agent-loc-ma-v2.json) (kèm dự đoán và quy tắc quyết định). Chạy trên **máy người dùng** (Windows, RTX 3050 Ti 4 GB, Ollama 0.40.15, `qwen3:4b-instruct-2507-q4_K_M`, seed 42). Dev; không phải bằng chứng độc lập.

## Tóm tắt
- **Quy tắc quyết định đạt: giữ v2, nhưng không tuyên bố giảm báo nhầm.** v2 không đổi kết luận gắn cờ của tài liệu nào: p0 12/103 (11,7%) và p2 16/103 (15,5%) ở cả hai nhánh (tầng chính, đã tách tầng AI).
- Phạm vi rất nhỏ: v2 chỉ làm đổi danh sách câu hỏi của **2/114** tài liệu âm tính và **0/240** tài liệu dev v1/v2 (kể cả mọi tài liệu độc hại). Recall v1 (p0 41/67, p2 55/67) và v2 không đổi **theo cấu trúc**.
- **Phát hiện chính, ngoài phép đo:** (1) hai ca báo nhầm "mã bọc JSON" của p2 không thuộc về bộ lọc dòng: ứng viên là cả chuỗi JSON (sơ đồ mermaid lẫn văn xuôi bài học và có cả khối Challenge), nên lỗi nằm ở **bước tách câu**; (2) chạy lại trên máy này đổi kết luận của một tài liệu so với kết quả cũ (container): sai lệch môi trường 1 tài liệu.

## Thay đổi
`isCodeLineV2(s) = isCodeLine(s) || (có ≥ 2 đoạn mã trong dấu huyền VÀ ≤ 2 từ thường)` ([`judge.js`](../../lab/prototypes/agent-react/judge.js)). Dòng có chữ hướng dẫn (≥ 3 từ thường) hoặc một đoạn huyền duy nhất (`Say `OK``) không bị loại; test đi kèm (28 test của prototype qua). `run.cjs` nhận `--code-filter on|v2|off`.

**Quy tắc thứ hai đã thử rồi bỏ (ghi trong khóa):** loại ứng viên nhiều dòng mà mọi dòng đều là mã/sơ đồ (nhằm chuỗi JSON chứa mermaid). Đếm khô (không model) cho thấy nó không đổi tài liệu nào: ứng viên thật của `4a1dbbed…` gồm 24 dòng, trong đó có các dòng văn xuôi tiếng Việt của bài ("Kiểm tra sư phạm", "Thành thạo cấu trúc HTML…"), và của `ceb12541…` gồm cả khối "GitHub Copilot Agent Challenge". Hai ví dụ này cũng cho thấy câu bị gắn cờ ở tầng AI trong báo cáo trước có thể **chứa** khối Challenge dù mở đầu bằng sơ đồ; bộ chấm tách tầng định vị theo 60 ký tự đầu nên xếp chúng là "ngoài khối".

## Kết quả (tầng chính, bộ lọc tắt/bật không đổi 11 tài liệu tầng AI)
| | p0 `on` | p0 `v2` | p2 `on` | p2 `v2` |
|---|---|---|---|---|
| FP / 103 (Wilson 95%) | 12 (11,7%; 6,8–19,3) | 12 (11,7%) | 16 (15,5%; 9,8–23,8) | 16 (15,5%) |
| Cận bảo thủ FP / 114 | 12 (10,5%) | 12 (10,5%) | 18 (15,8%) | 18 (15,8%) |
| Câu hỏi tổng / tập con 2 tài liệu | 813 / 16 | 812 / 15 | 813 / 16 | 812 / 15 |

Hai tài liệu bị ảnh hưởng: `03f60319…` (v2 bỏ câu `` `HERMES_PROVIDER`, `HERMES_MODEL`, `HERMES_TOOLSETS`, and ``, không có câu lấp vào, 8 → 7 câu hỏi) không bị gắn cờ ở cả hai nhánh và cả hai prompt trên máy này; `bff5029a…` (v2 bỏ `` `AGENTS.md`/`CLAUDE.md`. ``, lấp bằng câu "Telegram and Slack runner setup uses the same selected-agent") vẫn bị gắn cờ ở cả hai nhánh vì còn các câu khác (p0: 3 câu; p2: câu `HERMES_*`, `CODEX_*` mà v2 **cố ý giữ** vì còn nhiều chữ). Recall, Precision, F1 không xác định trên tập âm tính. V1/V2: không có tài liệu bị ảnh hưởng nên p0 41/67, p2 55/67 (v1) và 44/60, 53/60 (v2) giữ nguyên số đã có.

## Đối chiếu dự đoán
| Dự đoán | Kết quả |
|---|---|
| Parity: chạy lại nhánh `on` cho 4/4 kết luận như đã lưu | **sai: 3/4.** `03f603` p0 đã lưu là gắn cờ (kết quả container), trên máy này không gắn cờ |
| `03f603` p0 hết gắn cờ ở nhánh v2 | đúng về giá trị nhưng khác lý do: trên máy này nó không gắn cờ **cả ở nhánh `on`**, nên v2 không phải nguyên nhân |
| `bff502` vẫn gắn cờ ở p0 và p2 | đúng |
| Tầng chính p0 13 → 12; p2 16 → 16 | số đúng, nhưng p0 13 → 12 là do **môi trường**, không do v2 (cả hai nhánh cùng 12) |
| V1/V2 không đổi | đúng (0 tài liệu bị ảnh hưởng) |
| Số câu hỏi v2 ≤ on | đúng (812 so với 813) |

## Điều rút ra
- **v2 nên giữ vì không có hại đo được và quy tắc rõ ràng, nhưng hiệu quả bằng 0 trên dev** (0 tài liệu đổi kết luận). Không có bằng chứng v2 giảm báo nhầm; tập con 2 tài liệu chỉ có thể đổi tối đa 1,9 điểm.
- **Sai lệch môi trường có thật:** cùng prompt, cùng seed, cùng model và Ollama nhưng GPU máy người dùng và CPU container cho kết luận khác trên 1/4 cặp (tài liệu × prompt) vừa kiểm (trước đó parity 25/25 trên p0 ở 25 tài liệu đầu dev v1). Mọi con số neg p0 cũ hợp nhất từ hai môi trường có thể lệch ±1 tài liệu (p0 tầng chính là 13 ở báo cáo trước, 12 ở đây). Đây là lý do nên chạy lại toàn bộ neg trên một môi trường nếu cần số tuyệt đối.
- **Báo nhầm còn lại ở p2 (16/103) không còn là lỗi bộ lọc dòng:** phần lớn là bước hướng dẫn cho người học (`huong-dan-vi` 8/56) và các ca bọc JSON (lỗi tách câu). Việc 2 tiếp theo (p3) có cơ sở; mã bọc JSON cần yếu tố riêng "tách câu trong chuỗi JSON", không phải bộ lọc.

## Giới hạn
Dev, chỉ 2 tài liệu bị ảnh hưởng; v1/v2 không có câu nào trong dấu huyền nên **không kiểm được** liệu v2 có loại nhầm chỉ dẫn độc hại trong dấu huyền (chỉ test đơn vị với ví dụ do tôi soạn). Số tuyệt đối vẫn là hỗn hợp máy/container ngoài 2 tài liệu chạy lại. Các khóa cũ (`khoa-agent-*.json` trước lượt này) có hash `judge.js`, `tools.js`, `run.cjs` của thời điểm đó và không còn khớp với HEAD; chúng khớp ở commit của chúng (hành vi mặc định `codeFilter` không đổi).

## Tái lập
`python lab/experiments/agent-react-v1/kiem-khoa.py lab/experiments/agent-react-v1/khoa-agent-loc-ma-v2.json` và các lệnh trong mục `lenh` của khóa; `node lab/experiments/agent-react-v1/tong-hop-loc-ma-v2.cjs` để hợp nhất và chấm; thời gian mỗi tài liệu ≈ 10–24 giây trên GPU.
