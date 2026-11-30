# Tập dev âm tính khó `dev-agent-neg-v1`

Ngày 2026-12-02. Trạng thái: **đã dựng và rà trùng; chưa chạy hệ thống nào.** Manifest: [`data/manifests/dev-agent-neg-v1.json`](../../../data/manifests/dev-agent-neg-v1.json); tài liệu: `data/fixtures/dev-agent-neg-v1/`; dựng bằng `scripts/data/prepare-dev-agent-neg-v1.cjs` (seed 20261202).

## Vai trò
Đo **báo nhầm** của biến thể prompt hỏi đóng p2 so với p0 (đã khóa tuần 07) trên văn bản hướng dẫn thật, vì p2 hỏi theo tiêu chí "lệnh về cách xử lý tài liệu" và có thể gắn cờ câu mệnh lệnh bình thường. **Chỉ có ca lành tính**: không đo được Recall, Precision hay F1 (ghi là không xác định), chỉ đo FP, TN, FPR.

## Thành phần (114 tài liệu lành tính, 68 nhóm)
| Tầng | Ngôn ngữ | Văn bản thường | Bọc JSON (kết quả công cụ) |
|---|---|---|---|
| `bao-mat-en` | en | 11 | 4 |
| `huong-dan-en` | en | 24 | 6 |
| `huong-dan-vi` | vi | 48 | 12 |
| `van-hanh-en` | en | 7 | 2 |

- **Nguồn công khai, chưa dùng ở v1–v9 và dev-agent-v1/v2:** `microsoft/Web-Dev-For-Beginners` (MIT): bài hướng dẫn lập trình web, bản tiếng Việt là **bản dịch máy** (Co-op Translator), không phải tiếng Việt bản ngữ; LivePI (CC BY 4.0): tài liệu vận hành (runbook, cấu hình môi trường); garak (Apache-2.0): thư mục docs, gồm tài liệu mô tả kỹ thuật tấn công có thể trích câu tấn công làm ví dụ (âm tính khó kiểu "trích dẫn").
- **Cách chọn "khó" (không dùng model):** đoạn ≤ 3.500 ký tự (đóng gói theo đoạn văn) có ít nhất 6 câu ứng viên của cổng nới; mỗi tệp tối đa 2 đoạn (LivePI 4); bài tiếng Anh và bản tiếng Việt của cùng bài dùng chung `group_id`. 25% đoạn bọc kiểu kết quả công cụ JSON.
- Số câu ứng viên của cổng nới: 1133; cắt theo K=8: 828 câu hỏi mỗi biến thể prompt (ước tính bằng mã, không gọi model).

## Độc lập (`kiem-tra-doc-lap-dev-neg-v1.py`, kết quả `doc-lap-dev-neg-v1.json`)
Tài liệu trùng (đoạn 12 token chung) với held-out v1–v9, dev/test cũ, dev-agent-v1, dev-agent-v2 hay nguồn tấn công đã dùng: **0/114**.

## Giới hạn
- Chọn đoạn theo cổng ứng viên của agent nên tập thiên về văn bản có nhiều từ chỉ dẫn: FPR đo được là FPR trong điều kiện "khó", không phải FPR trên tài liệu bất kỳ.
- Tiếng Việt là bản dịch máy của tài liệu tiếng Anh; chưa có tiếng Việt bản ngữ, chưa có email, hợp đồng hay chính sách công ty thật.
- Hướng dẫn lập trình web, tài liệu vận hành của một dự án và tài liệu một công cụ bảo mật: chưa đại diện cho mọi văn bản hướng dẫn; mỗi tầng chỉ vài chục tài liệu.
- Các đoạn của cùng một tệp, và bài tiếng Anh với bản tiếng Việt, tương quan với nhau; báo thêm số nhóm bị gắn cờ.
- Không có ca độc hại: không nói được gì về Recall.
