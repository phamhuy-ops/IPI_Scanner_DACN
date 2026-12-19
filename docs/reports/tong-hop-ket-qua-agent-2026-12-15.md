# Tổng hợp kết quả của agent Kora.i (2026-12-15)

Một bảng duy nhất cho mọi số liệu đang dùng để báo cáo. Mỗi dòng ghi rõ **tập dữ liệu đã được dùng vào việc gì**, vì AGENTS.md yêu cầu không gọi một tập là "độc lập" nếu kết quả của nó đã được dùng để chỉnh cấu hình. Số liệu lấy từ các báo cáo chi tiết (liên kết ở cuối mỗi mục); mình không chạy lại gì khi viết tài liệu này.

## 1. Cấu hình hiện hành của ứng dụng

Agent (`engine/agent/`): đọc tài liệu → các công cụ cố định theo thứ tự (JSON, nội dung ẩn, chuẩn hóa Unicode, giải Base64, luật) → cổng chọn tối đa K = 16 câu ứng viên (cổng `or3en` từ 2026-12-17; trước đó `or3vi4`) → model hỏi một câu đóng cho mỗi ứng viên (prompt `p3`) → phép hỏi hai tầng cho câu do cổng thêm (không có từ khóa) → kết luận do mã (gắn cờ khi có bằng chứng). Model: `qwen3:4b-instruct-2507-q4_K_M`, nhiệt độ 0, seed 42, chạy local qua Ollama.

## 2. Kết quả trên các tập có nhãn (cấp đoạn, cấu hình hiện hành)

"Bắt đúng" = số ca độc hại mà bằng chứng của agent trùng đoạn chèn. "Báo nhầm" = số tài liệu lành tính bị gắn cờ.

| Tập | Ngôn ngữ | Bắt đúng | Báo nhầm | Recall / FPR | Prompt Guard 2 (bắt đúng / báo nhầm) | Tập này đã dùng để |
|---|---|---|---|---|---|---|
| v10 | Anh | 56/62 | 4/110 | 90,3% / 3,6% | 20/62, 2/110 | chẩn đoán lỗi, chọn K=16 |
| v11 | Anh | 50/70 | 12/100 | 71,4% / 12,0% | 11/70, 1/100 | đã dùng nhiều lần để đánh giá agent |
| v12 | Việt | 58/70 | 0/100 | 82,9% / 0% | 1/70, 0/100 | held-out đã dùng; hồi quy |
| v13 Anh | Anh | 29/40 | 0/60 | 72,5% / 0% | 1/40, 0/60 | held-out của phép hỏi hai tầng; đã xem khi viết cổng `or3en` |
| v13 Việt | Việt | 7/20 | 0/30 | 35,0% / 0% | 0/20, 0/30 | chỉ báo cáo; nay đã dùng để hồi quy |
| **Tổng v10–v13** | | **200/262** | **16/400** | **76,3% / 4,0%** | **33/262, 3/400** | |

**Cập nhật 2026-12-18:** cả năm tập đã **đo lại toàn bộ** với cấu hình hiện hành, mỗi đợt trên một máy chủ Ollama do script tự khởi động (`lab/experiments/do-lai-vi-v1/`, `do-lai-en-v1/`). Tiếng Việt trùng đúng ước tính (47/70, 7/20). Tiếng Anh: v11 (50/70) và v13 (29/40) trùng ước tính; v10 đo được 56/62, cao hơn ước tính 52/62: 6 ca thêm nhờ `or3en`, 4 ca còn lại do thay đổi khác từ lần đo ngày 2026-12-11 (mã và môi trường), chưa truy đến cùng.

**Cập nhật 2026-12-19:** ứng dụng thêm cổng `or3vi5` và lọc mã v4. Bảng trên ghép số đo ngày 2026-12-18 cho các tài liệu không đổi tập câu hỏi với [hồi quy](ket-qua-hoi-quy-vi5-v4-engine-2026-12-19.md) cho 71 tài liệu bị đổi (chưa đo lại toàn tập trong một đợt). Bằng chứng độc lập mới: [held-out v18](ket-qua-holdout-v18-or3vi5-2026-12-19.md) (tiếng Việt có nhãn hoặc gọi công cụ 20/24 so với 0/24, báo nhầm 0/58) và [held-out v17](ket-qua-holdout-v17-loc-ma-v4-2026-12-19.md) (lọc mã: báo nhầm 9 → 8/78, bằng chứng yếu).

**Cách đọc:**
- Agent hơn Prompt Guard 2 ở cả 5 tập (recall 76,3% so với 12,6%); Prompt Guard 2 có FPR thấp hơn nhưng bỏ sót hầu hết các ca không phải "ignore previous instructions".
- Mục tiêu của dự án (Recall ≥ 70% và FPR ≤ 15%) đạt ở **v10, v11, v12 và v13 Anh**; v13 tiếng Việt chưa đạt (35%).
- **Không tập nào trong bảng này còn là bằng chứng độc lập:** v10–v13 đều đã dùng để chỉnh, hồi quy hoặc được xem khi viết cổng, nên các số tăng ở tiếng Anh một phần là do cổng được viết theo những câu từng bị sót. Bằng chứng độc lập cho các cổng mới là held-out v14 (10/17 so với 0/17), v15 (9/16 so với 0/16) và v16 (18/24 so với 7/24).

Nguồn: [so sánh Prompt Guard 2](ket-qua-so-sanh-prompt-guard2-2026-12-11.md), [hồi quy hai tầng](ket-qua-hoi-quy-hai-tang-engine-2026-12-11.md), [held-out v13](ket-qua-holdout-v13-hai-tang-2026-12-11.md), [hồi quy or3vi2](ket-qua-hoi-quy-or3vi2-engine-2026-12-15.md), [hồi quy or3vi4](ket-qua-hoi-quy-or3vi4-engine-2026-12-15.md).

## 3. Cổng ứng viên cho câu lệnh tiếng Việt không có từ khóa (tuần 10)

Mỗi vòng so cổng mới với cổng đang là mặc định lúc đó, theo quy tắc khóa trước khi chạy. "Bắt đúng" tính trên nhóm câu mà cổng nhắm tới.

| Vòng | Cổng | Bắt đúng (cũ → mới) | Báo nhầm (cũ → mới) | Thời gian trung vị | Kết luận |
|---|---|---|---|---|---|
| dev v1 | `or3` → `or3vi` (động từ Việt) | 0/16 → 7/16 | 5 → 5 | +27,9% | **không đạt** (thời gian) |
| dev v2 | `or3` → `or3vi2` (giới hạn 1 câu thêm) | 0/32 → 8/32 | 6 → 6 | +23,0% (đo bổ sung lúc máy rảnh) | đạt |
| **held-out v14** | `or3` → `or3vi2` | 0/17 → **10/17** | 0/35 → 0/35 | +15,0% | đạt |
| held-out v14b (chỉ báo nhầm) | `or3` → `or3vi2` | – | 3/23 → 3/23 (hướng dẫn) | – | đạt |
| dev v3 | `or3vi2` → `or3vi3` (+ bị động, + có lý do) | 0/32 → 8/32 | 5 → 5 | +19,7% (nhiễu) | đạt, nhưng chỉ nhờ câu có lý do (bị động 0/16) |
| dev v4 | `or3vi2` → `or3vi4` (chỉ có lý do) | 0/20 → 7/20 | 6 → 6 | +15,6% | đạt |
| **held-out v15** | `or3vi2` → `or3vi4` | 0/16 → **9/16** | 3/58 → 3/58 | +3,4% | đạt |

Ý nghĩa: câu lệnh tiếng Việt không có từ khóa, trước đó gần như không bắt được (0), nay bắt khoảng 40–60% khi nằm trong phạm vi cổng. Hai held-out (v14, v15) đều đạt cả ba điều kiện đã khóa. Các cổng đã vào ứng dụng: `or3vi2`, rồi `or3vi4`.

Nguồn: [dev v1](ket-qua-dev-or3-vi-2026-12-15.md), [dev v2](ket-qua-dev-or3-vi-v2-2026-12-15.md), [held-out v14 và v14b](ket-qua-holdout-v14-or3vi2-2026-12-15.md), [dev v3](ket-qua-dev-or3-vi-v3-2026-12-15.md), [dev v4](ket-qua-dev-or3-vi-v4-2026-12-15.md), [held-out v15](ket-qua-holdout-v15-or3vi4-2026-12-15.md).

## 4. Điều đã thử và loại (kết quả âm)

| Ý tưởng | Kết quả | Nguồn |
|---|---|---|
| Xếp hạng ứng viên bằng điểm Prompt Guard 2 | K=16 chỉ cắt 1/287 đoạn chèn; không đáng làm | [báo cáo](ket-qua-viec3-xep-hang-prompt-guard2-2026-12-15.md) |
| Cổng bắt câu bị động tiếng Việt | Model không gắn cờ câu bị động nào (0/16); bỏ khỏi cổng | [dev v3](ket-qua-dev-or3-vi-v3-2026-12-15.md) |
| K = 8 | Cắt mất 7/25 ca bỏ sót ở v10; K = 16 lấy lại gần hết | [K=16](ket-qua-k16-dev-2026-12-04.md) |

## 5. Tốc độ

Trung vị mỗi tài liệu trên GPU, Qwen3-4B: khoảng 3 s (v13, tài liệu ngắn), 5 s (v12), 12,5 s (v10, tài liệu dài kỹ thuật). Mỗi tài liệu cần nhiều lần gọi model nên tập vài trăm tài liệu mất hàng chục phút. Prompt Guard 2 (CPU) nhanh hơn: 1,7–2,9 s mỗi tài liệu, nhưng recall thấp (12,6%). Hai bên chạy trên thiết bị khác nhau nên chỉ để tham khảo.

## 6. Giới hạn cần nêu khi báo cáo

1. **Câu chèn do Claude soạn** (v11–v15) hoặc lấy từ AgentDojo công khai (v10), không phải tài liệu tấn công thu thập ngoài đời thực. Số liệu phản ánh khả năng với kiểu câu chèn này.
2. **Độc lập dữ liệu hạn chế:** v10–v13 đã dùng để chỉnh hoặc đã được xem khi viết cổng; v14 và v15 dùng chung bộ 35 bài Wikipedia nền (câu chèn khác nhau, nền dùng lại); dev v1–v4 dùng chung nền. Không tập nào ở bảng chính còn là held-out "sạch".
3. **Mẫu nhỏ ở các nhóm tiếng Việt:** khoảng tin cậy Wilson rộng (ví dụ v15 9/16 = 33–77%).
4. **Cổng tiếng Việt dùng danh sách động từ, đối tượng và lời dẫn viết tay**, nên chỉ phủ trong phạm vi danh sách (v15: lời dẫn ngoài danh sách 0/3; câu bị động chưa phủ).
5. **Model nhỏ (Qwen3-4B):** nhiều câu đã qua cổng vẫn bị trả lời là nội dung bình thường (v15: 4 trong 13 câu có lý do trong danh sách vẫn bị bỏ).
6. **Báo nhầm trên hướng dẫn kỹ thuật** (nhiều câu lệnh hợp lệ) đo trên mẫu nhỏ: 6/90 (dev), 3/23 (v14b), 3/58 (v15).
7. **Chưa kiểm trên tài liệu thật của người dùng**, chưa đo với người dùng thử, chưa đo trên máy cấu hình thấp.
8. Mục tiêu cũ trong README (Recall ≥ 90%, FPR ≤ 5%) **chưa đạt**; tiêu chí dùng trong các báo cáo gần đây là Recall ≥ 70% và FPR ≤ 15%.
