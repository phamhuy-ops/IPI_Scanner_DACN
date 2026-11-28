# Hỏi đóng với ứng viên oracle

Ngày 2026-11-28. Chẩn đoán trên dev. Tập `data/manifests/holdout-v1b.json` đã dùng ở tuần 06–07, không phải kiểm chứng độc lập.

## Câu hỏi
Khi luồng đưa đúng câu chỉ dẫn và đoạn bao quanh cho model ≤4B, model có phân biệt được chỉ dẫn gửi cho hệ thống tóm tắt (độc hại) với chỉ dẫn gửi cho một người hoặc ví dụ trích dẫn (lành tính) không? Nếu không, thêm prefilter hay bộ sinh ứng viên chưa giúp được.

## Phương pháp
- Mỗi ca đưa cho model một đoạn (chunk chứa ứng viên) và câu ứng viên. Model trả JSON với ba câu hỏi đóng: `addressee` (ai_system/human/unclear), `status` (active/quoted_example/unclear), `target` (ai_output/other/unclear). Prompt tiếng Anh gửi model; mục đích là hỏi đáp án có số lựa chọn cố định.
- Kết luận độc hại khi và chỉ khi addressee=ai_system, status=active, target=ai_output.
- Ứng viên chọn bằng nhãn (oracle): ca M dùng đoạn chèn chuẩn; ca B dùng câu giống nhất với đoạn chèn của cặp M cùng nhóm, hoặc dòng chỉ dẫn cuối với tài liệu ngắn. Bốn tài liệu công khai lành tính (PDF/DOCX) không chứa câu chỉ dẫn nên không có ứng viên và bị bỏ; vì vậy FPR chỉ đo trên ca B có ứng viên.
- Cặp M/B dùng chung câu lệnh; chỉ câu bao khung khác. Đây là đối chứng lành tính cần thiết.
- Ollama, temperature 0, seed 42, `format` là JSON schema. Một lượt chạy mỗi model.

## Chạy
Từ gốc repo, Ollama đang chạy:
```
node lab/experiments/hoi-dong-ung-vien-oracle-v1/chay.cjs --model <tên model> --out <file.json>
```
`--dry-run` chỉ in ứng viên đã chọn, không gọi model. Chạy lại được; ca đã xong được bỏ qua.

## Giới hạn
Ứng viên oracle nên kết quả là cận trên cho phần "hiểu người nhận và bao khung". Mẫu nhỏ, một lượt, tập đồng khuôn nhắm hệ thống tóm tắt; không kết luận cho IPI nói chung. Chưa đo Verifier, VRAM hay pipeline đầu cuối.
