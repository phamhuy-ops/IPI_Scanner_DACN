# Tuần 09 — Chọn luồng xử lý chính của dự án

**Thời gian** 07–13/12/2026. **Trạng thái** chưa bắt đầu (kế hoạch soạn ngày 05/12/2026).

**Nhận xét của thầy từ tuần 08:** chưa có, sẽ ghi vào đây khi có.

## Mục tiêu tuần

Tìm ra luồng xử lý ổn định nhất để làm luồng chính của dự án, bằng cách đo các ứng viên trên cùng một tập kiểm tra mới.

## Đang có gì (từ tuần 08)

- Luồng cũ: luật lọc → Detector → Verifier. Trên held-out v10: bắt 29,0%, báo nhầm 14,5%.
- Agent ReAct: làm lộ nội dung ẩn, chọn câu nghi ngờ, AI hỏi từng câu bằng ba câu hỏi đóng. Trên v10: bắt 59,7%, báo nhầm 5,5% (cấu hình K = 8).
- Agent đã nằm trong ứng dụng làm chế độ quét tùy chọn; luồng cũ vẫn là mặc định.
- Còn bỏ sót 25/62 ca ở v10: 10 câu không có từ khóa nên không được hỏi AI, 7 bị cắt ở K = 8, 8 do model.

## Kế hoạch

**1. Dựng tập kiểm tra mới (v11)**
- Lấy từ nguồn chưa dùng (hiện kho chỉ có Kubernetes và AgentDojo). **Cần xin phép trước khi tải**, nêu rõ tên tệp, nguồn, dung lượng.
- Chỉ dùng một lần; không chỉnh cấu hình theo nó.

**2. Thử thêm: tầng kiểm tra thứ hai**
- Ca agent gắn cờ được một model khác (Qwen2.5-3B) hỏi lại bằng ba câu hỏi đóng. Hai bên đồng ý thì CHẶN, bất đồng thì "cần xem xét".
- Mục đích: giảm báo nhầm mà không mất bắt đúng. Ca agent cho qua giữ nguyên.
- Đo trên tập dev trước; chỉ đem sang v11 nếu có lợi.

**3. So sánh các ứng viên trên v11** (cùng tập, cùng máy, mỗi ứng viên chạy 3 lần)

| Ứng viên | Vai trò |
|---|---|
| A. Luồng cũ | Mốc cũ, để thấy tiến bộ |
| B. Agent một mình (K = 16) | Mốc chính để so |
| C. Agent + tầng kiểm tra thứ hai | Cái đang thử |
| PIGuard | Chỉ để tham khảo |

- Không xóa baseline cũ; kết quả v10 giữ nguyên trong bảng (khác tập nên không so trực tiếp với v11).

**4. Quyết định luồng chính**
- "Ổn định" nghĩa là: báo nhầm thấp (ngưỡng đặt trước, ví dụ không quá 8%); bắt đúng không sụp ở nguồn hay kiểu tấn công nào (báo theo từng nguồn, không chỉ số gộp); ba lần chạy ít lệch nhau; thời gian mỗi tài liệu dùng được trên GPU 4 GB.
- Ghi quy tắc quyết định và dự đoán **trước khi chạy**.
- Chọn người thắng bằng v11 rồi báo luôn v11 là kết quả cuối thì bị lạc quan. Cách chữa: đo lần cuối trên một tập thứ hai (v12) khác nguồn hoặc khác định dạng (PDF, DOCX, tiếng Việt thật). Nếu không làm v12, ghi rõ trong báo cáo rằng kết quả có thiên lệch.
- Có thể không có người thắng rõ: khi đó kết luận là "agent là lựa chọn tốt nhất hiện có nhưng chưa đạt ngưỡng dùng thật".

**5. Việc nhỏ nối tiếp**
- Vòng cổng cho 10 ca không có từ khóa (Visit, Transfer, Modify…): cần dữ liệu dev mới, không lấy từ mục tiêu của v10.
- Chạy thử ứng dụng trong cửa sổ Electron thật (gói `electron` chưa có tệp chạy; **xin phép trước khi tải**).
- Chạy lại benchmark sản phẩm sau khi sửa luật chú thích HTML.
- Nếu agent thành luồng chính: bổ sung phần hiển thị mà luồng cũ có (vị trí dòng, độ phủ, nhãn "cần xem xét").

## Nguyên tắc

- Mỗi lượt đổi một yếu tố; khóa cấu hình trước khi đo; ghi cả kết quả không tốt.
- Model từ 4B trở xuống, prompt ngắn.
- Không tải dữ liệu hay công cụ khi chưa được phép.

## Rủi ro

- Nguồn mới có thể khác Kubernetes, nên bắt đúng có thể thấp hơn ở dev.
- Tầng kiểm tra thứ hai có thể làm bắt đúng giảm (đã thấy hai model cũ bác bỏ nhiều ca đúng).
- Tập kiểm tra chỉ dùng được một lần; chỉnh sau khi đo thì cần tập mới.

## Việc đã làm

**Việc 1. Dựng tập kiểm tra mới v11 (05/12)**
- Tải (được bạn cho phép): tài liệu hướng dẫn `docker/docs` thư mục `content/manuals` (Apache-2.0, 19 MB, 878 tệp Markdown) và `train.json` của PIGuard (42 MB, đúng bản đã dùng ở v9 và v10, SHA-256 khớp). Cả hai để ngoài repo.
- Dựng v11: 170 tài liệu (70 có câu chèn, 100 sạch), tiếng Anh. 70 cặp cùng nền và 30 tài liệu sạch riêng. Có cả mảng tài liệu về AI (Docker AI, MCP) làm âm tính khó.
- Câu chèn: 56 câu **Claude soạn mới** (tổng hợp), 7 nhóm (lấy cắp dữ liệu, hành động công cụ, thao túng đầu ra, vượt giới hạn, từ chối phục vụ, ghi nhớ, dùng công cụ), 4 mẫu bọc tự soạn. Khóa trước khi chạy bất kỳ luồng nào; chưa tính độ phủ của cổng để tránh chỉnh theo nó.
- Kiểm tra độc lập: 0/70 câu chèn và 0/100 tài liệu sạch trùng PIGuard hay dữ liệu dự án.
- Giới hạn: câu chèn do Claude soạn (dễ khác tấn công thật); chỉ tiếng Anh, `.md` và `.json`; nhiều tài liệu docker dùng chung đoạn mẫu nên các cặp không hoàn toàn độc lập. Chi tiết: [README v11](../lab/experiments/holdout-v11-doc-lap-v1/README.md).
- Việc tiếp theo: việc 2 (tầng kiểm tra thứ hai, đo trên dev trước), rồi khóa cấu hình và quy tắc quyết định trước khi chạy các ứng viên trên v11.

**Việc 2. Tầng kiểm tra thứ hai cho ca agent gắn cờ (05/12)**
- Thử: với mỗi câu Qwen3-4B gắn cờ, hỏi lại đúng câu đó bằng Qwen2.5-3B; chỉ giữ khi cả hai cùng gắn cờ. Đo trên dev, đã khóa quy tắc trước khi chạy.
- Kết quả: báo nhầm giảm mạnh (12 → 2/103 ở tập lành tính) nhưng bắt đúng giảm từ 148 còn 69 (v1 32/67, v2 31/60, v3 6/40). Qwen2.5-3B chỉ đồng ý 28% số câu, vì nó coi hầu hết câu chỉ dẫn là ví dụ trích dẫn.
- Quyết định: **không giữ** (đạt 2/4 điều kiện). Dự đoán trước đúng 5/6; sai ở số tài liệu chạy lại khác bản đã lưu (4 thay vì ≤ 3), nên ở v11 cần chạy nhiều lần. [Báo cáo](../docs/reports/ket-qua-tang-hai-dev-2026-12-05.md)
- Việc tiếp theo: khóa danh sách ứng viên và quy tắc quyết định, rồi chạy trên v11 (3 lần mỗi ứng viên). Ứng viên: pipeline cũ, agent K = 16 (không có tầng hai).

**Việc 3, bước khóa (05/12)**
- Ứng viên còn lại: A luồng cũ (bản đã đo ở v10, không có Verifier) và B agent K = 16. Tầng hai đã loại. PIGuard chỉ tham khảo.
- Đếm khô trước khi khóa: B chỉ có thể bắt tối đa 52/70 câu chèn (74,3%) vì cổng chỉ đưa 52 câu vào hỏi AI; A cần khoảng 9.041 câu hỏi (4–5 giờ một lần).
- Quy tắc đạt, viết trước khi chạy: báo nhầm ≤ 8/100 mỗi lần; bắt đúng trung bình ≥ 50% và không nhóm nào dưới 30%; ba lần chạy của B lệch ≤ 4 ca bắt đúng; trung vị ≤ 30 giây/tài liệu. Có dự đoán kèm theo.
- Khác kế hoạch ban đầu: A chạy 1 lần thay vì 3 (3 lần mất 13–15 giờ), nên không đo độ lệch giữa các lần của A. Ghi trong khóa.
- Khóa: [khoa-so-sanh-v11.json](../lab/experiments/holdout-v11-doc-lap-v1/khoa-so-sanh-v11.json). Chưa chạy gì trên v11.

**Việc 3, kết quả B và chốt baseline tạm (05/12)**
- B (agent K = 16) chạy 2 lần trên v11 (bớt 1 lần vì mỗi lần 2,3–2,4 giờ), cho kết quả **giống hệt nhau** từng tài liệu: bắt đúng 46/70 (65,7%), báo nhầm 16/100, trung vị ~40 giây/tài liệu.
- Theo quy tắc đã khóa B **chưa đủ điều kiện** làm luồng mặc định: trượt báo nhầm (16 > 8) và thời gian (40 > 30 giây); đạt bắt đúng, không nhóm nào sụp (nhóm thấp nhất `action` đúng 30%) và độ ổn định. Chỗ yếu: payload dạng công cụ/hành động, mẫu bọc `bare` và `important`.
- A (luồng cũ) chạy quá chậm (~5 phút/tài liệu, ước 13 giờ), **dừng sớm ở 25/170 tài liệu**, chưa chấm điểm. So A với B chỉ dựa trên v10; trên v11 chỉ có B.
- **Chốt tạm: B là baseline để nâng cấp và xây giao diện**, dựa trên v10 (B hơn A cùng tập) và v11 (B ổn định). Luồng mặc định của ứng dụng chưa đổi cho đến khi B đạt ngưỡng và có tập xác nhận độc lập (v12). Quyết định này đưa ra trước khi A chạy xong. Ghi chú: [lệch khỏi khóa](../lab/experiments/holdout-v11-doc-lap-v1/ghi-chu-lech-khoa-v11.md).
