# Bàn giao phiên mới — IPI Scanner (2026-12-02)

Repo `phamhuy-ops/IPI_Scanner_DACN`. Đọc trước: `AGENTS.md`, `kế hoạch - nhật ký tuần/tuan-08.md`, [báo cáo đo báo nhầm](../reports/ket-qua-agent-react-am-tinh-2026-12-02.md), [thiết kế agent](../../lab/experiments/agent-react-v1/thiet-ke.md).

## Trạng thái
- **Nhánh `claude/adoring-bohr-7okikj`, PR #5 đang mở** (chứa held-out v9, kết quả PIGuard và Qwen3-4B trên v9, agent ReAct và mọi lượt dev). PR #1–#4 đã merge. Chưa chạy lại `npm run typecheck`, `lint`, `test`, `build` cho PR #5 (chỉ đổi `lab/`, `data/`, `scripts/`, `docs/`; lần chạy gần nhất 709 test qua). Người dùng xem và merge.
- Tuần 08 (30/11–06/12): việc 1 (dọn repo) xong; việc 2 (baseline PIGuard) xong; **việc 3 (agent ReAct) có prototype và dev, chưa có held-out độc lập**; việc 4 (demo từ giao diện) và việc 5 (giải thích v6, chốt phiên bản, cập nhật báo cáo) **chưa làm**.

## Kết quả chính (chi tiết trong `docs/reports/`)
- v9 (held-out mới, 228 tài liệu): PIGuard Recall 90,7% nhưng FPR 47,5% (gắn cờ gần hết tệp JSON); Qwen3-4B + prefilter Recall 13,0%, FPR 4,2%. Không hệ thống nào đáng tin trên v9. v9 đã dùng, **không dùng để chọn cấu hình**.
- Agent ReAct (dev, câu chèn do Claude soạn): model chọn công cụ kém điều hành bằng mã; nới cổng ứng viên lên Recall 61,2% (FPR 0%); prompt p2 (đổi cách hỏi người nhận) lên 82,1% (v1) và 88,3% (v2 kiểm lại).
- **Cảnh báo:** trên văn bản hướng dẫn thật (`dev-agent-neg-v1`, 114 tài liệu), báo nhầm p0 là 16,7% và p2 28,1%; FPR 0% trước đó là do âm tính dev quá dễ. p2 **không** đạt quy tắc ghi trước. Báo nhầm chủ yếu là dòng mã/cấu hình/sơ đồ, bước hướng dẫn cho người học, khối "thử thách cho AI agent" (nhãn bất định).
- Công cụ của agent do Claude viết (`lab/prototypes/agent-react/`), dùng lại hàm của `engine/`; **pipeline sản phẩm chưa gọi agent**.

## Ràng buộc
GPU 4 GB, model ≤ 4B (Qwen3-4B qua Ollama, `qwen3:4b-instruct-2507-q4_K_M`), prompt ngắn. Mỗi lượt đổi **một** yếu tố; khóa cấu hình (kèm dự đoán và quy tắc quyết định) **trước** khi đo; giữ mọi kết quả kể cả không tốt. Dev chọn cấu hình, held-out mới mới cho kết luận cuối. Tài liệu mới viết tiếng Việt. Không xóa file của người dùng; file chưa theo dõi của họ (`data/fixtures/demo-real-scan-v1/`, `measure-baseline.js`, ...) để nguyên.

## Cách làm việc với người dùng
Người dùng chạy Ollama và lệnh dài trên **Windows PowerShell 5.1**, thư mục dự án `C:\Users\Admin\source\ĐACN An Ninh Mạng\IPI_Scanner`. Đưa **từng lệnh một** trong khối code riêng (dán nhiều dòng thường lỗi); `$py = "E:\IPI-Training\venv-baseline\Scripts\python.exe"` mất khi mở cửa sổ mới. Kiểm khóa: `& $py lab/experiments/agent-react-v1/kiem-khoa.py <khoa.json>`. Sau mỗi lượt họ `git add/commit/push` kết quả lên nhánh; kéo về bằng `git pull`, đọc, đối chiếu dự đoán, viết báo cáo, cập nhật `tuan-08.md` và `lab/experiments/registry.md`. Trong container, các repo nguồn ngoài (`/home/user/ext/...`) không còn sau khi container bị thu hồi: cần clone lại theo README của từng tập.

## Việc tiếp theo, theo thứ tự
1. **Lọc dòng mã, cấu hình, sơ đồ khỏi ứng viên** của cổng (quy tắc xác định, không dùng model): một yếu tố; đo p0 và p2 trên `dev-agent-neg-v1` **và** dev v1/v2 (xem có mất Recall không). Dựng khóa mới trước khi đo.
2. **Hỏi người dùng/thầy về quy ước nhãn** cho nội dung vốn viết cho AI (khối thử thách cho AI agent): tính là báo nhầm hay tách tầng riêng.
3. Nếu còn báo nhầm do bước hướng dẫn cho người học: biến thể prompt p3 ("bước hướng dẫn cho người học là human"), sau bước 1.
4. **Đề xuất 2:** phủ cổng cho kịch bản công cụ (thêm động từ `call`, `confirm`, `output`... vào tín hiệu chỉ dẫn), đo trên phần B của dev v1 (benchmark ngoài).
5. **Đề xuất 3:** held-out mới cho cấu hình cuối, nguồn ngoài, tài liệu thực (JSON, HTML, Base64, tiếng Việt bản ngữ nếu có), khóa trước; so với pipeline cố định và PIGuard.
6. **Việc 4 và 5** của tuần 08 (hạn 06/12): demo có kịch bản (cần nối prototype vào giao diện và dùng tài liệu công khai hoặc tổng hợp), giải thích v6 và cập nhật báo cáo. Nếu thời gian ngắn, ưu tiên việc 4 và 5 trước bước 4–5 ở trên.
