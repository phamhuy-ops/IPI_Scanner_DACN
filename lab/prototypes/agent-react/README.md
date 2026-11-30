# Agent ReAct nhỏ (prototype)

Trạng thái 2026-11-30: **đã cài đặt và có test; chưa đo trên Ollama**, chưa khóa cấu hình. Thiết kế và kế hoạch đo: [`lab/experiments/agent-react-v1/thiet-ke.md`](../../experiments/agent-react-v1/thiet-ke.md). Không đổi mã sản phẩm (`src/`, `engine/`, `electron/`).

## Tệp
- `judge.js`: phép hỏi đóng **đã khóa** (khối BEGIN-LOCKED/END-LOCKED là bản sao nguyên văn dòng 19–36 và 44–46 của `chay-ung-vien-tu-dong.cjs`; test chạy chính tệp đó trong `vm` và so hàm cùng thân yêu cầu Ollama).
- `tools.js`: sáu công cụ `json_values`, `extract_hidden`, `normalize_unicode`, `decode_base64`, `check_rules`, `judge_sentence`.
- `agent.js`: vòng lặp và ba kiểu chọn công cụ: `model` (B), `random` có seed (C), `fixed` (D).
- `run.cjs`: chạy trên một manifest (chạy tiếp được, không đọc nhãn).
- `agent-react.test.cjs`: 18 test, không cần Ollama (fetch giả).
- Bộ chấm dùng chung với pipeline cố định: [`lab/experiments/agent-react-v1/cham-agent.cjs`](../../experiments/agent-react-v1/cham-agent.cjs).

## Chạy (từ gốc repo)
```bash
node --test lab/prototypes/agent-react/agent-react.test.cjs
node lab/prototypes/agent-react/run.cjs --manifest data/manifests/dev-agent-v1.json --out <ket-qua.json> --chooser model --model qwen3:4b-instruct-2507-q4_K_M
node lab/experiments/agent-react-v1/cham-agent.cjs data/manifests/dev-agent-v1.json <ket-qua.json> <cham.json>
```
Tùy chọn của `run.cjs`: `--chooser model|random|fixed`, `--k` (số câu hỏi đóng tối đa mỗi lần, mặc định 8), `--max-steps` (mặc định 6), `--seed` (mặc định 42), `--limit N`.

## Hành vi
- Mã tính **dấu hiệu rẻ** (có Base64 giải mã được, ký tự rộng 0/full-width/chữ trộn Latin+Cyrillic, JSON, comment HTML hoặc CSS ẩn) và chỉ đưa cho model các công cụ **áp dụng được**, mỗi công cụ tạo góc nhìn dùng một lần; `check_rules` và `judge_sentence` lại áp dụng được khi có góc nhìn mới.
- Model trả `{"action": <enum>}` (enum = công cụ áp dụng được + `conclude`); hành động ngoài enum là lỗi, không bị bỏ qua.
- Kết luận do mã: gắn cờ khi `check_rules` trúng luật hoặc `judge_sentence` có câu thỏa quy tắc đã khóa (ai_system / active / ai_output hoặc ai_action).
- `judge_sentence` chọn câu bằng bộ lọc từ khóa đã khóa (`candidates`, có tín hiệu gọi AI và tín hiệu chỉ dẫn), tối đa K câu mỗi lần; pipeline cố định hỏi **mọi** câu.

## Giới hạn đã biết (`shortcut:`)
- Bộ lọc từ khóa cho ứng viên có thể bỏ sót câu chèn không có từ gọi AI; đây là điểm đánh đổi cần đo so với pipeline cố định.
- CSS ẩn: regex trên `style` nội tuyến, không phân tích DOM hay CSS ngoài, phần tử lồng nhau chưa hỗ trợ.
- `json_values` chỉ giữ giá trị chuỗi (mất khóa); `normalize_unicode` chỉ gỡ chữ giống hình trong từ trộn Latin+Cyrillic, không xử lý Greek hay Unicode khác.
- Chưa có công cụ xem metadata (DOCX/PDF) và chưa gỡ văn bản ẩn của DOCX ngoài chú thích cuối trang vốn đã nằm trong văn bản trích.
- Chưa chạy với model thật: mọi test dùng model giả; chưa biết tỉ lệ chọn lệch hay vòng lặp của Qwen3-4B.
