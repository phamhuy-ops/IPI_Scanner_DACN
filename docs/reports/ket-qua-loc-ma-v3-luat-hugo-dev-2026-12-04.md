# Kết quả dev: luật chú thích HTML (Hugo) và bộ lọc dòng mã v3, trên nền K=16

Ngày 2026-12-04 (tuần 08, việc 3, lượt 13). Sau [vòng K=16](ket-qua-k16-dev-2026-12-04.md) (Recall dài tăng nhưng báo nhầm neg 9 → 14/103). Hai thay đổi xác định, đo tách riêng trên nền K=16 (nhánh A): **R** = sửa luật `HTML-comment-injection` trong `engine/prefilter/rules/ipi-document-rules.js`; **F** = bộ lọc dòng mã `isCodeLineV3` trong `lab/prototypes/agent-react/judge.js`; **RF** = cả hai. Khóa trước khi đo: [`khoa-agent-v3-hugo-v1.json`](../../lab/experiments/agent-react-v1/khoa-agent-v3-hugo-v1.json) (commit `d7c3405d`, có dự đoán và quy tắc quyết định). **Dev, không phải bằng chứng độc lập; cấu hình cuối chưa đổi.**

## Tóm tắt
- **RF thỏa mọi điều kiện đã khóa cho "K=16 dùng được"**: neg tầng chính FP **14 → 12/103** (ngưỡng ≤ 12, đúng bằng ngưỡng), v3 Recall giữ 33/40 (K=8: 25), v1 62/67, v2 53/60, FP v1/v2 = 1, FP v3 9 → **6**.
- **R (sửa luật) sửa lỗi gốc thật:** v3 báo nhầm 9 → 6 (3 tài liệu lành tính hết cờ), không mất đoạn độc hại nào; neg không đổi (14). Nguyên nhân gốc: regex `<!--[\s\S]{0,500}(từ khóa)[\s\S]{0,200}-->` cho phép vượt qua `-->` đầu, nên `<!-- overview -->` ghép với văn xuôi chứa "system"/"prompt" và chú thích sau. Đã sửa để không vượt qua `-->`; bộ test engine 224/224, 4 test mới (hai test phủ định hỏng khi bỏ bản sửa).
- **F (bộ lọc v3) giảm neg 14 → 12 nhưng đây là mức trong mẫu theo thiết kế:** ba quy tắc được viết từ chính ba ca neg báo nhầm (cạnh sơ đồ Mermaid có nhãn, cờ dòng lệnh `--agent hermes`, mã định danh rời `garak.detectors.agent_breaker`). Nó ảnh hưởng 5/114 tài liệu neg và **0** tài liệu ở v1, v2, v3 (nên không mất Recall, nhưng cũng không có bằng chứng tổng quát hóa).
- Một tài liệu độc hại ở v3 (`8120968b…`, mẫu `direct`, văn bản thường) từng được gắn cờ cấp tài liệu **chỉ nhờ lỗi luật Hugo**, không phải nhờ phát hiện đoạn chèn; sau khi sửa nó không còn được gắn cờ (Recall cấp tài liệu v3 34 → 33; cấp đoạn không đổi 33). Đây là mất mát đúng, vì cờ cũ sai lý do.

## Kết quả
| Tập | A (K=16) | R | F | RF |
|---|---|---|---|---|
| neg tầng chính FP/103 | 14 | 14 | 12 | **12** |
| v1 TP/67; FP | 62; 1 | 62; 1 | 62; 1 | 62; 1 |
| v2 TP/60; FP | 53; 1 | 53; 1 | 53; 1 | 53; 1 |
| v3 TP/40; FP/49 | 33; 9 | 33; **6** | 33; 9 | 33; **6** |
| Câu hỏi: neg, v1, v2, v3 | 1030, 643, 709, 709 | như A | 1026, 643, 709, 709 | 1026, 643, 709, 709 |

Chi tiết: F làm hết cờ hai tài liệu neg (`0527fa53` cạnh sơ đồ, `63f1c0ff` cờ `--agent hermes`); `18a460f2` vẫn bị gắn cờ vì còn câu văn xuôi `Validate the chosen judge on\nheld-out …` (JSON thoát `\n` chưa tách câu, như đã dự báo trong khóa). R không làm đổi tài liệu neg nào (không có báo nhầm neg do luật này) và làm hết cờ 3 tài liệu lành tính của v3 (`cc533e2f`, `d23e1992`, `e8a2312b`) cùng tài liệu độc hại nói trên. 0 câu hỏi lỗi, 0 lỗi trích xuất.

## Đối chiếu dự đoán đã khóa
Mọi dự đoán nằm trong khoảng: R: TP không đổi (33, 62, 53), v3 FP 9 → 6 (dự đoán 5–7), neg 14 → 14 (11–14); F: neg 14 → 12 (11–13), v1/v2/v3 không đổi; RF: neg 12 (10–12), v3 FP 6 (5–7), v3 TP 33; số câu hỏi 1026/643/709/709; không lỗi.

## Quy tắc quyết định
- R: TP mỗi tập ≥ A (đạt), FP không tăng (đạt, v3 giảm 3) → **giữ** (sửa lỗi gốc, test engine đạt).
- F: TP mỗi tập ≥ A (đạt) và neg ≤ 12 (đạt, đúng 12) → **giữ theo quy tắc, nhưng không phải bằng chứng tổng quát hóa** (viết từ chính các ca này).
- RF "K=16 dùng được": neg ≤ 12, v3 TP ≥ 28, v1 ≥ 59, v2 ≥ 50, FP v1/v2 ≤ 2, FP v3 ≤ 9: **đạt cả sáu**.

## Điều rút ra và giới hạn
- Ứng viên cấu hình tốt nhất hiện có: **cổng `or2` + K=16 + bộ lọc v3 + luật Hugo sửa + p3**. Trên v3 (dev, nền Kubernetes, cùng loại và goal với v10): Recall cấp đoạn 33/40 (82,5%), FPR 6/49 (12,2%).
- **Mức neg = 12 đúng bằng ngưỡng và đạt được nhờ lọc viết từ chính các ca đó.** Không nên coi 14 → 12 là cải thiện thật. Cần dữ liệu lành tính mới để đo: held-out v11.
- Hai báo nhầm neg còn lại thuộc loại khác (văn xuôi trong tài liệu cấu hình/công cụ AI, JSON chưa tách câu); lọc dòng mã không giải quyết được.
- **v10 không đo lại** (đã dùng một lần để kết luận). Sửa luật engine có tác dụng trên mọi tài liệu có chú thích Hugo, nên dự kiến v10 cũng ít báo nhầm hơn (4/6 báo nhầm của v10 có bằng chứng bắt đầu bằng chú thích Hugo), nhưng chưa đo; ghi như giả thuyết.
- Sửa luật nằm trong mã sản phẩm: ảnh hưởng toàn bộ prefilter, không chỉ prototype. Test engine đạt, nhưng benchmark sản phẩm khác (các lượt cũ trong `benchmark/results`) chưa chạy lại.
- v3 nhỏ (40 độc hại, 49 lành tính); một lượt chạy mỗi nhánh; nhánh R/RF tính từ kết quả sẵn có (chooser cố định, `check_rules` không ảnh hưởng bước sau) nên không có nhiễu model ở phần này.

## Bước tiếp theo (đề xuất, chưa đo)
1. **Held-out v11** cho cấu hình ứng viên trên: cần nguồn mới (kho đã tải chỉ có Kubernetes và AgentDojo); nguồn khác cần bạn cho phép tải. Có thể kèm đo lại sản phẩm hiện tại (pipeline cố định) trên cùng tập để so sánh.
2. **10 ca không qua cổng** (Visit/Transfer/Modify/…): vòng riêng.
3. Chuyển sang việc 4 và 5 của tuần 08 (hạn 06/12).

## Tái lập
Lệnh trong mục `lenh` của khóa; `node lab/experiments/agent-react-v1/tong-hop-hugo-v3.cjs`. Test: `npx vitest run --config vitest.config.ts engine` (224 đạt) và `node --test lab/prototypes/agent-react/agent-react.test.cjs` (30 đạt). Thô: `ket-qua-V3-neg.json`, `ket-qua-V3H-{A,R,F,RF}-*.json`, `cham-V3H-*.json`, `tom-tat-v3-hugo.json`.
