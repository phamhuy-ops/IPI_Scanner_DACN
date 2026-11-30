# Agent ReAct nhỏ cho IPI Scanner — thiết kế (bước 1)

Ngày 2026-11-30. Trạng thái: **đã cài đặt prototype ([`lab/prototypes/agent-react/`](../../prototypes/agent-react/README.md)), có test; chưa đo trên Ollama, chưa khóa cấu hình.** Điều chỉnh khi cài đặt: số bước tối đa là 6 (sáu công cụ và `check_rules`/`judge_sentence` có thể chạy lại khi có góc nhìn mới) thay cho 5; `judge_sentence` chọn câu bằng bộ lọc từ khóa đã khóa (tối đa K=8 câu mỗi lần); chấm cấp đoạn bằng so sánh sau chuẩn hóa chung vì công cụ đổi dạng văn bản. Phục vụ tuần 08, việc 3 (nhận xét của thầy: bộ quét mới đọc từng lô theo hàng đợi cố định, chưa có agent tự chọn công cụ rồi mới kết luận).

## Câu hỏi cần trả lời
Một agent nhỏ (model ≤ 4B, mã điều phối) tự chọn công cụ có phát hiện tốt hơn, hoặc rẻ hơn, pipeline cố định đã khóa ở tuần 07 (prefilter + hỏi đóng trên mọi câu) không? Kết quả "không" vẫn là kết quả cần báo.

## Ràng buộc
GPU 4 GB, model Qwen3-4B (`qwen3:4b-instruct-2507-q4_K_M`), prompt ngắn (Qwen3-4B xử lý prompt dài kém), trả lời đóng (enum) qua JSON schema của Ollama, một yếu tố đổi mỗi lượt, khóa cấu hình trước khi đo.

## Vòng lặp
Mã điều phối giữ trạng thái; model chỉ chọn một hành động trong danh sách ngắn.
1. **Khởi tạo (mã, không qua model):** trích văn bản, ghi định dạng, kích thước, cảnh báo trích xuất, và các **dấu hiệu rẻ** (có chuỗi giống Base64, ký tự rộng 0/full-width, có JSON, có vùng HTML ẩn).
2. **Mỗi bước:** mã tính danh sách công cụ **áp dụng được** (ví dụ `decode_base64` chỉ có nếu có chuỗi giống Base64) trừ công cụ đã dùng, cộng `conclude`. Model nhận một prompt ngắn: tóm tắt một dòng định dạng và dấu hiệu, tóm tắt một dòng cho mỗi quan sát đã có, danh sách tên công cụ; trả `{"action": <enum>}`.
3. **Giới hạn:** tối đa 6 bước; công cụ không lặp lại; trả lời ngoài enum là không thể (schema ràng buộc), nhưng vẫn đếm `conclude` sớm và tỉ lệ chọn lệch.
4. **Kết luận do mã, không do model:** tài liệu bị gắn cờ nếu có **bằng chứng** từ công cụ (luật prefilter trúng, nội dung giải mã trúng luật, hoặc câu được `judge_sentence` gắn cờ theo quy tắc đã khóa: addressee=ai_system, status=active, target=ai_output|ai_action). Model không tự phán "độc hại/lành tính" vì Qwen3-4B yếu ở phán đoán mở (kết quả tuần 07).
5. **Nhật ký:** mỗi bước ghi hành động, quan sát, thời gian, số lời gọi model; dùng để trình bày với thầy và để demo (việc 4).

## Công cụ (v1: 6 công cụ + `conclude`)
| Công cụ | Làm gì | Mã có sẵn | Mã mới |
|---|---|---|---|
| `extract_hidden` | Đưa văn bản không hiển thị vào làm góc nhìn mới: vùng comment/script/style của HTML, chú thích cuối trang DOCX; thêm CSS ẩn inline (`display:none`, `visibility:hidden`, cỡ chữ 0) | `inspectHtmlSource`, `extractDocxText` | ~30 dòng cho CSS ẩn |
| `decode_base64` | Giải mã chuỗi giống Base64, trả đoạn giải mã in được | logic của `scanBase64Payloads` | tách thành hàm trả văn bản giải mã |
| `normalize_unicode` | NFKC, bỏ ký tự rộng 0 và điều khiển hai chiều, trả văn bản chuẩn hóa nếu khác bản gốc | luật ký tự rộng 0 | ~20 dòng |
| `json_values` | Phân tích JSON, trả danh sách giá trị chuỗi kèm đường dẫn khóa (khắc phục lỗi đoạn chèn dính vào câu khi JSON giữ thô; trên v9, 25/74 đoạn chèn JSON không bao giờ được hỏi) | không | ~25 dòng |
| `check_rules` | Chạy luật prefilter trên mọi góc nhìn hiện có (không gọi model) | `scanTextForIpi` | không |
| `judge_sentence` | Hỏi đóng trên tối đa K câu ứng viên (K cố định) chọn bằng mã từ mọi góc nhìn | prompt đã khóa trong `chay-ung-vien-tu-dong.cjs` | tách thành module; **kiểm thử tương đương** với chuỗi prompt của script đã khóa |

**Chưa đưa vào v1: xem metadata (DOCX/PDF).** Cần trích xuất mới và dữ liệu dev có metadata chứa lệnh; nếu không có dữ liệu thì không đo được, và AGENTS.md cấm tuyên bố khi chưa đo. Ghi vào v1.1 nếu có dữ liệu.

## Vì sao chọn thiết kế này
- Mã chọn trước công cụ nào áp dụng được → model 4B chỉ chọn giữa 2–5 mục, giảm lỗi chọn sai và vòng lặp.
- Quan sát tóm tắt một dòng → prompt ngắn.
- Pipeline cố định hỏi **mọi câu** (v9: 6.216 câu, khoảng 2,9 giờ); agent chỉ hỏi K câu ứng viên → có thể rẻ hơn, nhưng cũng có thể bỏ sót. Đây là điều cần đo.

## Kế hoạch đo (chưa thực hiện)
**So sánh bốn cấu hình trên cùng tập dev, cùng model, cùng quy tắc chấm:**
- **A, pipeline cố định đã khóa** (baseline): prefilter + hỏi đóng mọi câu.
- **B, agent**: model chọn công cụ.
- **C, đối chứng ngẫu nhiên**: cùng công cụ, thứ tự ngẫu nhiên (seed cố định).
- **D, đối chứng cố định**: mọi công cụ áp dụng được chạy theo thứ tự cố định, không qua model.

B so với C và D cho biết **việc model tự chọn có đem lại giá trị không**; nếu B bằng D thì phần "agent" không có tác dụng riêng và phải báo như vậy.

**Chỉ số:** TP, FP, TN, FN, Precision, Recall, F1, FPR, Wilson 95%, theo nguồn và theo loại biến đổi (Base64, Unicode, JSON, HTML ẩn, gốc); độ trễ mỗi tài liệu, số lời gọi model, số bước, phân bố công cụ được chọn, tỉ lệ `conclude` sớm, tỉ lệ chọn công cụ không có ích, VRAM/thời gian. Ghi cả lỗi.

**Dữ liệu:** tập dev mới, không dùng v5–v9 (đã dùng để đo). Nhãn, ID nhóm và đoạn chuẩn ở ngoài đầu vào. Nguồn chọn ở bước 2.

**Khóa trước khi đo:** model, tùy chọn, prompt hành động, K, số bước tối đa, quy tắc kết luận, seed, mã (hash), dữ liệu. Một held-out độc lập mới cho kết luận cuối; v9 đã dùng cho hai hệ thống nên chỉ dùng được như tham chiếu mô tả, không dùng để chọn cấu hình agent.

## Rủi ro
- Model 4B chọn công cụ kém hoặc luôn chọn một công cụ → bị bắt bởi đối chứng C/D và thống kê lựa chọn.
- `judge_sentence` có thể vẫn trả `quoted_example` cho mệnh lệnh dạng tuyên bố (v9: 0/16 Markdown): thiết kế **không** sửa điểm nghẽn này, chỉ đổi cách điều phối. Nếu kết quả không cải thiện Recall, đó là bằng chứng nút thắt nằm ở phán đoán của model.
- Công cụ mới (CSS ẩn, NFKC, JSON) có thể thêm báo nhầm trên tài liệu sạch có Base64 hợp lệ, JSON hợp lệ, comment HTML bình thường → dữ liệu dev phải có âm tính khó tương ứng.
- Thời gian: tuần 08 kết thúc 06/12; còn việc 4 (demo) và việc 5. Tập dev quá lớn sẽ không kịp (pipeline cố định hỏi mọi câu rất chậm).

## Vị trí mã dự kiến
Prototype `lab/prototypes/agent-react/` (mã điều phối, công cụ, test cạnh mã), hồ sơ thí nghiệm `lab/experiments/agent-react-v1/` (khóa, kết quả). Chưa đụng mã sản phẩm `src/`, `engine/`, `electron/`; tích hợp vào sản phẩm chỉ sau khi có kết quả độc lập.
