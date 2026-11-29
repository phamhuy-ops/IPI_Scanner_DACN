# Tuần 07 — Rà nhãn, đánh giá A/B và tìm nguyên nhân kém với IPI mới

**Thời gian** 23–29/11/2026.

## Việc đã làm

- **Rà nhãn v2 và tái lập timeout.** Hoàn tất rà người 15 tài liệu rồi đối chiếu với Claude (Claude rà mù đủ 90 ID). Hai ca chưa rõ người nhận được giữ nhãn uncertain. Chạy lại 28 ca v1b: luồng tuần 05 không timeout, cấu hình A tuần 06 có 11 timeout ở Detector. [Phiếu rà người](../docs/weekly/summaries/week-07-chi-tiet/02-phieu-ra-nguoi.md) · [Tái lập timeout](../docs/weekly/summaries/week-07-chi-tiet/04-tai-lap-timeout-detector.md)
- **Đánh giá A/B trên v2.** Khóa dữ liệu, model, prompt và runner trước khi chạy 90 tài liệu. A được 4 TP, 5 FP; B được 0 TP, 19 FP. Giữ A làm mặc định. [Kết quả A/B](../docs/weekly/summaries/week-07-chi-tiet/05-ket-qua-holdout-v2.md)
- **Tìm lỗi citation và thử nhánh HTML ở lab.** Từ BIPIA, tách ba câu hỏi khi rà tài liệu (chỉ dẫn gửi cho ai, có phải ví dụ trích dẫn không, có đổi đầu ra không). Thử nhiều biến thể; chưa biến thể nào đủ điều kiện đưa vào scanner. Nhánh HTML cấu trúc đúng 6/6 ca IPI và không báo nhầm 6 ca sạch trên 12 HTML dev, nhưng tập này đã dùng để thiết kế nên chưa phải kết quả độc lập. [Căn cứ và đối chứng](../docs/weekly/summaries/week-07-chi-tiet/06-hanh-vi-chung-va-citation.md)
- **Tìm nguyên nhân kém với IPI mới (làm cùng Claude).** Cài Ollama và Qwen3-4B, đo riêng từng tầng rồi chạy toàn pipeline trên máy mình (RTX 3050 Ti, 4 GB). Luật lọc không bắt được đoạn chèn nào của dạng mới (0/14 ở v1b) và còn quyết định đoạn nào Agent được đọc. Detector 4B hỏi mở gần như không tìm ra gì (0/12; có gợi ý đúng cũng chỉ 2/12). Cả hai cấu hình pipeline đều 0/14.
- **Đổi cách hỏi model và thử cải thiện.** Đưa một câu nghi vấn kèm vài câu quanh nó rồi hỏi 3 câu có đáp án cố định. Qwen3-4B làm được, ba model nhỏ hơn thì không. Sau đó thử từng cách một: model chọn câu thay cho từ khóa, mở rộng sang tấn công gọi công cụ, coi "agent" không nêu tên là AI, nói rõ "AI đang đọc", hỏi "có ăn khớp chủ đề không", gộp với luật lọc.
- **Tạo sáu tập kiểm tra mới (v3 đến v8).** v3 và v4 do Claude soạn; v5 đến v8 lấy từ nguồn ngoài (InjecAgent, Realistic Prompt Injections, BIPIA, LLMail-Inject, AgentDojo). Cấu hình khóa trước khi chạy mỗi tập.
- **Viết báo cáo và mở pull request.** [Báo cáo chẩn đoán](../docs/reports/chan-doan-prefilter-agent-2026-11-28.md), [tóm tắt cho giảng viên](../docs/reports/tom-tat-chan-doan-cho-giang-vien.md), 5 báo cáo tuần 07, pull request #1. Cài thêm plugin Ponytail cho Claude (chỉ có tác dụng trên máy mình).

## Kết quả

**Holdout-v2-explicit (90 tài liệu)**

| Kết quả trên 90 tài liệu | A mặc định | B compact |
|---|---:|---:|
| TP / FP / TN / FN | 4 / 5 / 40 / 41 | 0 / 19 / 26 / 45 |
| Precision | 44,4% | 0,0% |
| Recall L2 | 8,9% | 0,0% |
| F1 | 14,8% | 0,0% |
| FPR | 11,1% | 42,2% |
| Ca sạch Cần xem xét | 24 | 17 |
| Timeout Detector | 44 | 0 |
| Độ trễ p50 / p95 | 90,0 / 92,2 giây | 30,5 / 280,6 giây |

A và B dùng cùng tập, cùng seed và cùng cách chấm. A vẫn có Recall thấp, nhưng B không xác nhận được ca IPI nào và có FPR cao hơn. Tiêu chí khóa trước lượt chạy giữ A.

**Các tập kiểm tra độc lập** (cấu hình khóa trước khi chạy; không báo nhầm ở cả bốn tập, tổng 125 tài liệu lành tính)

| Tập | Nguồn | Phát hiện |
|---|---|---|
| v5 | InjecAgent, Realistic Prompt Injections | 4/26 (15,4%) |
| v6 | BIPIA | 5/18 (27,8%) |
| v7 | LLMail-Inject | 2/24 (8,3%) |
| v8 | AgentDojo | 15/30 (50,0%) |

## Kết luận

- Bộ quét chưa giữ được khả năng phát hiện trên tài liệu mới. V2 đã dùng để phân tích lỗi nên chuyển thành tập dev.
- Lỗi tập trung ở ba điểm: nhận sai người nhận, không phân biệt chỉ dẫn thật với ví dụ trích dẫn, không xác định được đích đầu ra. Với model 4B, hỏi mở thất bại còn hỏi ngắn, đáp án đóng, có ngữ cảnh giúp rõ rệt.
- Kết quả phụ thuộc mạnh vào kiểu tấn công (8% đến 50%). Model hay bỏ sót câu chỉ dẫn đứng riêng một dòng hoặc lẫn trong email. Skill không liên quan vì chưa nạp vào Agent.
- Chưa thể nói hệ thống đã tốt với IPI mới và chưa đưa vào scanner. Không thử model lớn hơn 4B vì GPU 4 GB không đáp ứng.

## Khó khăn và việc tiếp theo

Thầy nhận xét bộ quét mới đọc tài liệu theo hàng đợi cố định, chưa có agent tự chọn công cụ, chưa so sánh với công cụ có sẵn, demo chưa có kịch bản và repo còn nhiều file thừa. Các việc này được xếp thành kế hoạch trong [Tuần 08](./tuan-08.md).

[Tóm tắt tuần 07](../docs/weekly/summaries/week-07/01-ke-hoach-va-muc-tieu.md) · [Vấn đề và quyết định](../docs/weekly/summaries/week-07/04-van-de-va-quyet-dinh.md) · [Kế hoạch chuyển tiếp](../docs/weekly/summaries/week-07/05-ke-hoach-tuan-sau.md)
