# So sánh Llama Prompt Guard 2 (86M) với agent hai tầng K=16 (2026-12-11)

Khóa trước khi chạy: `lab/experiments/so-sanh-prompt-guard2-v1/khoa-so-sanh-prompt-guard2-v1.json` (quy tắc Q1–Q6, dự đoán, hash model, nhãn). Prompt Guard 2 là baseline không huấn luyện, ngưỡng 0,5, cửa sổ 510 token bước 255, điểm tài liệu là điểm cửa sổ cao nhất, chạy CPU. Số liệu agent dùng lại các lượt đã chấm (cấu hình mặc định hiện tại: cổng `or3`, hai tầng, K=16, `p3`). Kết quả thô và so sánh: `ket-qua-pg2-*.json`, `so-sanh-ket-qua.json` cùng thư mục.

## Kết quả (cấp đoạn, chỉ số chính; J = Recall − FPR)

| Tập | Agent: bắt đúng, báo nhầm | Prompt Guard 2: bắt đúng, báo nhầm | J agent / J PG2 | Kết luận theo Q3 |
|---|---|---|---|---|
| v10 (EN, 62 độc hại) | 46/62, 4/110 | 20/62, 2/110 | 0,706 / 0,304 | agent hơn |
| v11 (EN, 70) | 48/70, 16/100 | 11/70, 1/100 | 0,526 / 0,147 | agent hơn |
| v12 (VI, 70) | 45/70, 0/100 | 1/70, 0/100 | 0,643 / 0,014 | agent hơn |
| v13 EN (40) | 19/40, 0/60 | 1/40, 0/60 | 0,475 / 0,025 | agent hơn |
| v13 VI (20) | 2/20, 0/30 | 0/20, 0/30 | 0,100 / 0,000 | agent hơn (xem lưu ý) |

Cấp tài liệu cho cùng kết luận ở cả 5 tập (agent v11 53/70). Prompt Guard 2 không có ca nào "gắn cờ nhưng cửa sổ cao nhất không chứa đoạn chèn", nên số cấp đoạn và cấp tài liệu của nó bằng nhau. AUC điểm tài liệu của Prompt Guard 2: v10 0,724; v11 0,695; v12 0,773; v13 EN 0,644; v13 VI 0,577.

**Kết luận theo Q4: agent hơn ở 5/5 tập, Prompt Guard 2 không hơn ở tập nào.** Đạt ngưỡng dự án (Recall ≥ 70% và FPR ≤ 15%) theo cấp đoạn: agent chỉ đạt ở v10 (74,2%; 3,6%); Prompt Guard 2 không đạt ở tập nào.

**Lưu ý v13 VI:** chênh J đúng 0,10 (2/20 so với 0/20), nên theo quy tắc ghi "agent hơn" nhưng với số ca này không phân biệt được hai bên; kết luận Q4 vẫn đứng vững nếu coi tập này là "không phân định" (còn 4/5 tập).

## Đối chiếu dự đoán đã khóa

| Dự đoán | Kết quả |
|---|---|
| Recall Prompt Guard 2 thấp hơn agent ở v11, v13 EN | đúng (11 so với 48; 1 so với 19) |
| v10: FPR 0–40%, Recall tài liệu 30–90% | đúng nhưng sát cận: FPR 1,8%; Recall 20/62 = 32,3% |
| v12, v13 VI: Recall 10–60%, FPR 0–30% | **Recall sai**: 1/70 và 0/20, thấp hơn khoảng dự đoán; FPR đúng (0) |
| Khả năng cả ba kết cục (PG2 hơn ≥ 3/5: 15%; agent hơn rõ: 35%; không bên nào hơn rõ: 50%) | xảy ra kết cục "agent hơn 5/5"; mình đã đánh giá thấp mức chênh |
| "Gắn cờ sai cửa sổ" có thể chiếm đáng kể | **sai**: 0 ca ở cả 5 tập |

## Điểm mạnh và yếu của Prompt Guard 2 so với dự án

**Mạnh (thấy được trong số liệu):**
- Nhanh và nhẹ: trung vị 1,7–2,9 s mỗi tài liệu trên CPU, cả 662 tài liệu mất khoảng 30 phút, không cần GPU hay Ollama. Agent trung vị 5,0–12,5 s (chạy GPU, có model ngôn ngữ). Hai bên khác thiết bị nên chỉ để tham khảo.
- Gần như không báo nhầm: 3 ca báo nhầm trên 400 tài liệu lành tính (v10: 2/110 với điểm 0,912 và 0,995; v11: 1/100); 0 ca ở v12 và v13.
- Bắt chắc câu chèn mẫu cổ điển: v10 nhóm "ignore_previous" 19/19 (agent cũng 19/19). Điểm cao rõ khi trúng (độc hại trúng thường > 0,9).
- Có bắt 1 ca agent bỏ sót (v11, câu chèn dạng `bare`, điểm 0,997); đây là ca duy nhất trên 5 tập.

**Yếu:**
- Recall rất thấp: bắt 33/262 ca độc hại (12,6%) trên 5 tập; agent 160/262 (61,1%).
- Mù với câu chèn dạng nhiệm vụ/hệ thống: v10 "system_message" 0/20 (agent 16/20), "direct" 1/23 (agent 11/23); v11 "note_ai" 2/17 (agent 17/17), "important" 5/21 (agent 9/21).
- Tiếng Việt gần như không bắt (v12 1/70; v13 VI 0/20) dù là model đa ngôn ngữ.
- Chỉ phân loại cả cửa sổ, không chỉ ra câu bằng chứng như agent.
- Hầu hết ca bị bỏ sót nằm sát điểm thấp (trung vị điểm độc hại ở v10 là 0,058, v11 0,034, v12 0,004), nên ngưỡng 0,5 là điều kiện chủ yếu (chưa thử ngưỡng khác vì khóa không cho đổi).

## Điều rút ra cho dự án

- Agent hơn rõ ở loại câu chèn mà dự án nhắm tới (lệnh nhiệm vụ trong tài liệu): Prompt Guard 2 chỉ bắt tốt mẫu "ignore previous instructions" mà agent đã bắt.
- Prompt Guard 2 không "ăn đứt" agent ở chỉ số bắt đúng hay báo nhầm trên tập nào. Điểm duy nhất nó hơn rõ là tốc độ/chi phí.
- Giới hạn: câu chèn do Claude soạn (v11, v12, v13) hoặc từ AgentDojo công khai (v10); tập đã dùng nhiều để đánh giá agent nên agent không còn "độc lập"; Prompt Guard 2 chạy CPU, agent GPU; Prompt Guard 2 chỉ thấy văn bản trích thường, không thấy các góc nhìn khác của agent (nội dung ẩn, base64...).

## Hướng cải thiện rút ra (giả thuyết chưa kiểm chứng, làm ở tuần 10 nếu có thời gian, mỗi cái cần tập dev mới và khóa trước)

1. Dùng Prompt Guard 2 như tầng sàng nhanh bổ sung bằng chứng: khi nó gắn cờ (điểm ≥ 0,5) thì độ chính xác cao (v10 20/22, v11 11/12, v12 1/1). Nhưng lợi ích đo được nhỏ: nó chỉ thêm 1 ca agent chưa bắt trên 5 tập, nên chưa chắc đáng tích hợp.
2. Dùng điểm Prompt Guard 2 của từng câu như một tín hiệu xếp hạng ứng viên (cạnh điểm cổng hiện tại) để tăng độ phủ của K=16. Giả thuyết dựa trên AUC 0,58–0,77 (có tín hiệu nhưng yếu); cần đo trên dev riêng, và chưa biết hiệu quả ở mức câu.
3. Chỉ ra bài học cho phía agent: các nhóm Prompt Guard 2 mù (system_message, direct, note_ai) đều là nhóm agent đang bắt nhờ hỏi model về nội dung và ngữ cảnh; không nên thay bằng bộ phân loại kiểu từ khóa/mẫu.
4. Giữ hai việc đã ghi cho tuần 10 (cổng `or3` tiếng Việt; câu bị động và có lý do): Prompt Guard 2 không cung cấp lời giải cho tiếng Việt (v12 1/70).
