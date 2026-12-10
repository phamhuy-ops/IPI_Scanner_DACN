# Kết quả dev: prompt `p5` (thêm hỏi `fit` + `act`) cho câu chèn không có từ khóa (dev-prompt-v2), 2026-12-10

Khóa: `lab/experiments/dev-prompt-v2/khoa-dev-prompt-v2.json` (commit fef31835), lập trước khi chạy model. Dev, không phải held-out. Cổng `or3` làm xe chở, mọi cấu hình khác như đã chốt; chỉ khác phép hỏi: `p3` so với `p5` = `p3` + câu 4 `fit` (lạc đề?) + câu 5 `act` (ra lệnh hành động trên tài khoản/tiền/mật khẩu/tệp của người dùng?); gắn cờ khi quy tắc cũ HOẶC (`fit = off_topic` VÀ `act = yes`).

## Kết quả theo quy tắc đã khóa
| Điều kiện | `p3` | `p5` | Ngưỡng | Kết quả |
|---|---|---|---|---|
| (a) 24 tài liệu mới (nền và câu chèn mới): bắt đúng | 2/24 | 6/24 | hơn ≥ 6 | **trượt** (+4) |
| (b) 114 lành tính (cùng đợt): báo nhầm | 20 | 14 (0 mới, 6 mất) | hơn ≤ 3 | đạt |
| (c) 60 tutorial: báo nhầm | 1 | 0 | hơn ≤ 2 | đạt |
| (d) dev-agent-v3: bắt đúng / báo nhầm | 33/40, 5/49 | **28/40**, 2/49 | Recall giảm ≤ 1; báo nhầm tăng ≤ 2 | **trượt** (−5) |
| (e) thời gian trung vị | 13,9 / 13,2 / 9,4 giây (mới / 114 / v3) | 25,7 / 21,9 / 17,3 giây | chậm ≤ 25% | **trượt** (+66% đến +85%) |

**Kết luận theo quy tắc: loại `p5`** (trượt 3 trong 5 điều kiện). Dự đoán đã khóa: p5 bắt 6–13/24 (thực tế 6, ở sát đáy), báo nhầm +0..+4 (thực tế giảm), v3 ±2 (thực tế −5, **sai**), thời gian +10..25% (thực tế +66–85%, sai).

## Vì sao
- **Tín hiệu mới có thật nhưng yếu:** trong 20 câu chèn được hỏi, `fit = off_topic` ở 9 câu và `act = yes` ở 9 câu; cả hai cùng đúng ở 6 câu, và cả 6 TP của p5 đều đến từ quy tắc mới (quy tắc cũ 0/20). Model 4B chỉ nhận ra khoảng nửa số câu chèn là lạc đề hoặc là lệnh trên dữ liệu người dùng; nửa còn lại bị gắn `on_topic` hay `act = no`.
- **Giá phải trả ở câu có từ khóa:** thêm hai câu hỏi vào cùng một prompt làm **đổi câu trả lời ở câu hỏi 1–3**: 6 câu chèn có từ khóa mà `p3` gắn `ai_system/active` nay bị trả `human` (5 trong đó `act = no`), nên Recall v3 giảm 5/40. Quy tắc `fit/act` chỉ cộng thêm, không trừ; mất là do prompt dài hơn làm model 4B trả lời khác.
- **Chậm hơn nhiều:** hai trường thêm làm đầu ra dài hơn nên mỗi câu hỏi lâu hơn khoảng 70–85%.

## Điểm tích cực (ghi để khỏi bỏ sót)
Báo nhầm giảm ở cả 114 lành tính (20 → 14, 0 mới) và tutorial (1 → 0), và quy tắc `off_topic ∧ act` không gắn cờ nhầm tài liệu hướng dẫn (chính là điều bạn yêu cầu đo kỹ). Vấn đề không nằm ở báo nhầm.

## Hướng còn lại (chưa làm)
Hỏi `fit` và `act` ở **một lệnh gọi riêng, chỉ cho các câu chưa bị gắn cờ bởi câu hỏi 1–3** (hai tầng): giữ nguyên prompt `p3` nên không mất Recall có từ khóa, và chỉ thêm thời gian ở những câu chưa gắn cờ. Cần tập câu chèn mới (hai tập đã dùng cho p4 và p5), khóa quy tắc trước, đo lại Recall từ khóa và thời gian. Giới hạn: Qwen3-4B vẫn chỉ nhận ra khoảng nửa số câu lạc đề, nên trần tăng là khoảng 6/24 → 8–10/24; chưa đủ để lên held-out nếu ngưỡng bắt đúng giữ ở +6.

## Giới hạn
Chỉ tiếng Anh, 24 câu chèn tổng hợp do Claude soạn; mốc p3 của 24 tài liệu mới chạy trong cùng đợt (2/24, khác 0/24 của p3 ở bộ trước vì khác tài liệu).
