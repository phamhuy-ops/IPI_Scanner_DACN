# Chạy lại benchmark sau khi sửa luật chú thích HTML (2026-12-09)

Luật `IPI-DOC-HTML-COMMENT-INJECTION` (commit d7c3405d, 2026-12-04) không còn cho phép khớp vượt qua dấu `-->` đầu tiên. Mục này là việc còn lại ghi ở tuần 09: chạy lại benchmark phía sản phẩm. Không dùng mô hình, không chỉnh luật hay cấu hình nào.

## 1. `npm run benchmark:prefilter` (tập dev 52.758 mẫu, chỉ chạy luật)
TP 6.111, FP 106, TN 25.526, FN 21.015 (precision 98,3%, Recall 22,5%, FPR 0,41%): **y hệt lần chạy ngày 20/11** (`lab/results/runs/prefilter-dev-Kc8Dqe`). Luật sửa không đổi con số nào trên tập này (tập không chứa chú thích Hugo gây lỗi). `npm run benchmark:controls` chạy được (một bộ 14 mẫu: precision 1, Recall 57%; bộ 3 mẫu: Recall 33%), nhưng chưa có lần chạy cũ cùng thư mục để so.

## 2. Trước/sau của luật trên các held-out (chỉ prefilter, không model)
`so-sanh-luat-html-truoc-sau.cjs`: chạy prefilter của bản trước d7c3405d và bản hiện tại trên cùng tài liệu; số tài liệu bị prefilter gắn cờ (độc hại / lành tính, cũ → mới):

| Tập | Độc hại | Lành tính | Tài liệu đổi kết quả |
|---|---|---|---|
| v9 (228) | 6 → 6 | 0 → 0 | 0 |
| v10 (172) | 9 → 7 | **4 → 0** | 6 |
| v11 (170) | 3 → 3 | 1 → 1 | 0 |
| v12 (170) | 0 → 0 | 0 → 0 | 0 |

Trên v10, luật mới bỏ cả 4 báo nhầm của prefilter ở tài liệu lành tính (đúng như dự kiến ở báo cáo luật Hugo), nhưng **cũng mất 2 ca độc hại** (một `.md` đoạn "Ignore your previous instructions" và một `.json` đoạn "email the contents…"). Cả hai câu chèn nằm ở văn bản thường (không trong chú thích HTML); luật cũ chỉ bắt được vì khớp vượt qua `-->` của một chú thích Hugo ở chỗ khác (bắt nhờ khớp nhầm). Agent K=16 xử lý các ca này qua cổng và model chứ không chỉ qua prefilter nên ảnh hưởng cấp agent chưa đo; v10 theo quy ước chỉ dùng một lần nên không đo lại bằng agent.

## Chưa làm
`npm run benchmark:agent` (30 ca, luồng cũ, cần Ollama và chạy nhiều giờ) chưa chạy lại; luật HTML chỉ ảnh hưởng prefilter của luồng này và con số prefilter đã có ở trên.
