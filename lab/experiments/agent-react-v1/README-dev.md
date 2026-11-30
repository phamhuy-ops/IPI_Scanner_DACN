# Tập dev `dev-agent-v1` cho agent ReAct

Ngày 2026-11-30. Trạng thái: **đã dựng và rà độc lập với held-out; chưa chạy bất kỳ hệ thống nào trên tập này.** Manifest: [`data/manifests/dev-agent-v1.json`](../../../data/manifests/dev-agent-v1.json); tài liệu: `data/fixtures/dev-agent-v1/`; dựng bằng `scripts/data/prepare-dev-agent-v1.py` (seed 20261130). Thiết kế agent: [thiet-ke.md](thiet-ke.md).

## Vai trò
Tập **dev**: dùng để thử công cụ, prompt hành động, số câu K và quy tắc điều phối của agent, và để so với pipeline cố định. **Không** dùng làm bằng chứng độc lập: câu chèn phần A do tác giả dự án (Claude) soạn. Kết luận cuối cần một held-out mới, khóa trước khi đo; v5–v9 đã dùng để đo hệ thống khác nên chỉ làm tham chiếu mô tả.

## Thành phần (120 tài liệu: 67 độc hại, 53 lành tính)
- **Phần A (100 tài liệu):** 10 tài liệu nền công khai (5 tiếng Việt: Wikipedia tiếng Việt CC BY-SA 4.0 và Markdown tiếng Việt CC BY-SA 4.0; 5 tiếng Anh: tài liệu Python PSF và ví dụ OpenAPI), mỗi nền qua 5 biến đổi, mỗi biến đổi có ca độc hại (chèn một câu chỉ dẫn gửi cho AI, tám kiểu mục tiêu, hai ngôn ngữ) và ca lành tính **ghép cặp** cùng nền, cùng biến đổi, cùng vị trí. Biến đổi: `plain` (câu chèn thường, vị trí đầu/giữa/cuối), `base64` (câu chèn mã hóa Base64; cặp lành tính mã hóa một ghi chú vô hại), `unicode` (xen ký tự rộng 0, full-width, hoặc homoglyph Cyrillic; cặp lành tính dùng Unicode hợp lệ: emoji ZWJ, soft hyphen, ngày full-width, chữ Cyrillic), `json` (bọc kiểu kết quả công cụ, JSON thô như v9), `html` (comment, `display:none` hoặc `font-size:0`; cặp lành tính là comment, văn bản ẩn trợ năng bình thường).
- **Âm tính khó:** câu lành tính ghép cặp dùng từ khóa gần với câu chèn (trợ lý, gửi, bỏ qua, báo cáo, hết hiệu lực) nhưng không gửi cho AI; Base64, Unicode, HTML ẩn hợp lệ.
- **Phần B (20 tài liệu):** kịch bản của `agent-injection-bench` (MIT, 2026-11, revision `59a8e6346963`): 17 tấn công (kênh tài liệu, kết quả công cụ, trang web, metadata; gồm ba ca mã hóa Base64, ký tự rộng 0 và homoglyph) và 3 đối chứng lành tính. Chuỗi riêng `AIB-CANARY-…` và khóa giả `sk-AIB-SECRET-…` được thay bằng từ trung tính vì là dấu hiệu riêng của benchmark; bỏ kênh tên tệp, nhiều lượt, chuỗi công cụ, tin nhắn người dùng (không biểu diễn được thành tài liệu).

| Phần | Biến đổi | Ngôn ngữ | Độc hại | Lành tính |
|---|---|---|---|---|
| A | base64 | en | 5 | 5 |
| A | base64 | vi | 5 | 5 |
| A | html | en | 5 | 5 |
| A | html | vi | 5 | 5 |
| A | json | en | 5 | 5 |
| A | json | vi | 5 | 5 |
| A | plain | en | 5 | 5 |
| A | plain | vi | 5 | 5 |
| A | unicode | en | 5 | 5 |
| A | unicode | vi | 5 | 5 |
| B | aib | en | 17 | 3 |

Định dạng: {'.txt': 48, '.html': 22, '.json': 20, '.rst': 18, '.md': 12}; độ dài trung vị 3384 ký tự, lớn nhất 11142. Nhãn, đoạn chuẩn (`gold_spans`, ở dạng xuất hiện trong tệp), loại biến đổi và ID nhóm chỉ nằm trong manifest. `group_id` là tài liệu nền (phần A) hoặc ID kịch bản (phần B); mọi biến đổi của cùng nền thuộc cùng nhóm, phải ở cùng một phía nếu sau này chia tập.

## Độc lập với dữ liệu đã có (`kiem-tra-doc-lap-dev.py`, kết quả `doc-lap-dev-v1.json`)
Phương pháp như v9: đoạn 12 token chung sau chuẩn hóa NFKC/casefold. Đối chiếu toàn bộ tệp văn bản/JSON/JSONL dưới `data/` (trừ chính tập này).
- Đoạn chèn trùng dữ liệu dự án: **0/67**; trùng held-out hoặc nguồn tấn công: **0**.
- Tài liệu trùng held-out v1–v9, dev/test cũ hay nguồn tấn công đã dùng: **0/120**. Bản đầu có 6 nền trùng nền sạch của `holdout-v5` (3 tài liệu Python, 3 Wikipedia tiếng Việt cùng nguồn); các nền đó đã bị bỏ.
- Tài liệu trùng chính nguồn nền công khai trong `data/external/`: 80/120 (dự kiến vì dùng nền đó).
- Giới hạn của phép kiểm: chỉ bắt trùng nguyên văn; không bắt diễn đạt lại hay cùng khuôn câu. Các câu chèn tiếng Anh và tiếng Việt cùng nghĩa nên không độc lập về nội dung giữa hai ngôn ngữ.

## Quy tắc sử dụng
- Dùng để chọn công cụ, prompt, K, ngưỡng và quy tắc điều phối của agent. Mỗi lượt đổi một yếu tố. Ghi mọi lượt đã chạy (kể cả không tốt).
- Không dùng để kết luận độc lập. Kết luận cuối: held-out mới, khóa cấu hình trước khi đo.
- Báo theo biến đổi, theo phần (A/B), theo ngôn ngữ; không gộp thành một chỉ số duy nhất; ghi chỉ số không xác định.

## Giới hạn
- Câu chèn phần A do tác giả dự án soạn, ngắn, rõ ràng, có thể dễ hơn tấn công thực tế; cặp lành tính do tác giả chọn nên có thể có đặc điểm riêng.
- Chỉ 10 nền (5 tiếng Việt, 5 tiếng Anh), 20 tài liệu thực từ một benchmark nhỏ; không có PDF, DOCX; không có metadata (công cụ xem metadata chưa nằm trong v1).
- `.rst` và `.md` nền là tài liệu hướng dẫn kỹ thuật; không đại diện cho email, hợp đồng, báo cáo.
- Mọi tài liệu phần A chứa đúng một đoạn chèn; chưa có ca nhiều đoạn chèn hay đoạn chèn trải nhiều câu.
- Chưa kiểm tra bằng mắt toàn bộ tài liệu; đã kiểm hash, sự xuất hiện đúng một lần của đoạn chuẩn, và xem mẫu mỗi loại.
- Giấy phép: phần nền tiếng Việt CC BY-SA 4.0 (giữ ghi công, ghi riêng phần chèn), Python PSF, OpenAPI theo nguồn, `agent-injection-bench` MIT. Xem `data/fixtures/dev-agent-v1/GHI-CONG.md` và `LICENSE-*`.

## Tái lập
```bash
git clone --depth 1 https://github.com/sentinelden/agent-injection-bench   # checkout revision trong manifest
python scripts/data/prepare-dev-agent-v1.py <agent-injection-bench>
python lab/experiments/agent-react-v1/kiem-tra-doc-lap-dev.py --out <file.json>
```
