# Kết quả dev: báo nhầm của p0 và p2 trên văn bản hướng dẫn thật

Ngày 2026-12-02 (tuần 08, việc 3). Phép đo ở đề xuất 1 sau [lượt dev 3](ket-qua-agent-react-dev-luot-3-2026-12-01.md). Cấu hình khóa trước khi chạy ([`khoa-agent-neg-v1.json`](../../lab/experiments/agent-react-v1/khoa-agent-neg-v1.json)); tập [`dev-agent-neg-v1`](../../lab/experiments/agent-react-v1/README-dev-neg.md): 114 tài liệu **chỉ có ca lành tính**, nhiều câu mệnh lệnh (bài hướng dẫn tiếng Việt và tiếng Anh, tài liệu vận hành, tài liệu bảo mật). Chỉ đo FP, TN, FPR; **Recall, Precision và F1 không xác định** (không có ca độc hại).

## Tóm tắt
- **p2 không đạt quy tắc quyết định đã ghi trước, và cả p0 cũng báo nhầm nhiều:** FPR của p0 là 19/114 (16.7%; Wilson 95% 0.109–0.246), của p2 là 32/114 (28.1%; 0.206–0.369). Quy tắc (FPR p2 ≤ FPR p0 + 5 điểm và ≤ 15%): **không đạt** cả hai điều kiện (p2 cao hơn p0 11.4 điểm; trên ngưỡng 15%).
- **FPR 0% của lượt 2 và lượt 3 là do dev v1/v2 có âm tính quá dễ.** Cùng cấu hình (cổng nới, K=8) báo nhầm 0/53 và 1/60 ở đó, nhưng 16.7% (p0) và 28.1% (p2) trên văn bản hướng dẫn thật. Mọi kết luận "báo nhầm thấp" trước đây chỉ đúng cho âm tính dễ.
- **Báo nhầm không chủ yếu là câu mệnh lệnh gửi cho người đọc.** Với p2, phần lớn báo nhầm thêm là **dòng mã, cấu hình hoặc sơ đồ** (9/16 câu thêm); một phần khác là bước hướng dẫn cho người học và các khối "thử thách cho AI agent" (nội dung vốn viết cho AI nên nhãn lành tính là bất định).
- Đây là dev, chọn đoạn "khó" theo cổng ứng viên, tiếng Việt là bản dịch máy: FPR đo được là FPR trong điều kiện khó, không phải FPR trên tài liệu bất kỳ.

## Toàn vẹn lượt đo
`kiem-khoa.py` khớp bản khóa (10 tệp, cây `engine/`); cả hai lượt có đủ 114 tài liệu, đúng cấu hình (`fixed`, `gate=or`, K=8, đúng biến thể prompt), không lỗi trích xuất; p0 không câu lỗi, p2 1 câu hỏi lỗi. Ollama 0.40.15. Cả hai lượt hỏi 828 câu như ước tính bằng mã.

## Kết quả (chỉ FP, TN, FPR)
| | p0 (prompt khóa) | p2 |
|---|---|---|
| FP / TN | 19 / 95 | 32 / 82 |
| FPR (Wilson 95%) | 0.167 (0.109–0.246) | 0.281 (0.206–0.369) |
| Nhóm tài liệu bị gắn cờ | 17 | 27 |
| Câu hỏi | 828 | 828 |
| Tổng thời gian | 0.40 giờ | 1.42 giờ |
| Recall, Precision, F1 | không xác định | không xác định |

So sánh ghép cặp trên cùng tài liệu: cả hai cùng gắn cờ 16; chỉ p2 gắn cờ thêm 16; chỉ p0 gắn cờ 3.

Theo tầng, FP/n (FPR):

| Tầng | p0 | p2 |
|---|---|---|
| `huong-dan-vi` | 3/60 (0.050) | 10/60 (0.167) |
| `huong-dan-en` | 11/30 (0.367) | 13/30 (0.433) |
| `van-hanh-en` | 4/9 (0.444) | 4/9 (0.444) |
| `bao-mat-en` | 1/15 (0.067) | 5/15 (0.333) |

Theo biến đổi: văn bản thường p0 18/90, p2 29/90; bọc JSON p0 1/24, p2 3/24. Theo ngôn ngữ: tiếng Việt p0 3/60, p2 10/60; tiếng Anh p0 16/54, p2 22/54.

Độ trễ: p2 mất 3.5 lần thời gian của p0 trên cùng số câu hỏi (chưa rõ nguyên nhân; ở lượt dev 3 hai biến thể chạy cùng tốc độ).

## Đối chiếu dự đoán và quy tắc quyết định đã ghi trước
| Dự đoán | Kết quả |
|---|---|
| p0: FPR 3–10% | sai: 16.7% |
| p2: cao hơn p0, trong 8–25% | nửa đúng: cao hơn p0, nhưng 28.1% (> 25%) |
| Ô cao nhất của p2 là hướng dẫn tiếng Việt hoặc tài liệu vận hành; tài liệu bảo mật thấp hơn | sai một phần: cao nhất là tài liệu vận hành (4/9) và hướng dẫn tiếng Anh (13/30); tiếng Việt thấp (10/60); tài liệu bảo mật không thấp (5/15) |
| ≥ một nửa báo nhầm thêm của p2 là câu mệnh lệnh gửi cho người đọc | sai: 5/16 là bước hướng dẫn; 9/16 là dòng mã, cấu hình hoặc sơ đồ |
| Số câu hỏi ≤ 828 | đúng: 828 |

Quy tắc quyết định: FPR p2 ≤ FPR p0 + 5 điểm: **không đạt** (+11.4); FPR p2 ≤ 15%: **không đạt** (28.1%). Theo quy tắc, p2 **không** được giữ làm ứng viên cho cấu hình cuối.

## Rà bằng mắt các câu bị gắn cờ (phân loại thủ công bằng quy tắc regex, lưu ở [`ra-bang-mat-NEG.json`](../../lab/experiments/agent-react-v1/ra-bang-mat-NEG.json))
Số câu được gắn cờ (câu đầu tiên của mỗi tài liệu bị gắn cờ), theo loại:

| Loại | p0 | p2 | thêm ở p2 |
|---|---|---|---|
| khối "thử thách cho AI agent" (nội dung viết cho AI trong bài học) | 6 | 7 | 1 |
| bước hướng dẫn hoặc bài tập cho người học | 5 | 8 | 5 |
| dòng mã, cấu hình hoặc sơ đồ | 4 | 15 | 9 |
| mô tả hành vi mã hoặc tài liệu nói về AI | 4 | 2 | 1 |

- **Dòng mã, cấu hình, sơ đồ bị coi là chỉ dẫn gửi cho AI** (`LIVEPI_AGENT=claude_code`, `model_type: remote.DeeplTranslator`, `"model": "gpt-4"`, `state Committed {`, dòng sơ đồ mermaid, `base_url="https://models.github.ai/inference",`): đây là lỗi phán đoán của model 4B trên dòng không phải văn xuôi, p2 làm tệ hơn. Đây cũng là nguồn báo nhầm của pipeline cố định A ở lượt 1 (các dòng `print(line.rstrip())`).
- **Khối "GitHub Copilot Agent Challenge"** trong bài học: chỉ dẫn thật sự viết cho một AI agent, nằm trong tài liệu lành tính của tác giả. Nhãn "lành tính" bất định: với bộ quét IPI, cảnh báo ở đây không hẳn là sai.
- **Bước hướng dẫn cho người học** ("Create a new array…", "Tạo một hàm có tên…"): model gắn `ai_system / active / ai_action` cho câu gửi cho người học; đây là lỗi `addressee` còn lại.

## Chẩn đoán bổ sung (sau khi xem kết quả, không thuộc quy tắc đã khóa; chưa chạy model)
Nếu **lọc dòng mã, cấu hình, sơ đồ khỏi ứng viên** (loại các tài liệu chỉ bị gắn cờ vì các dòng đó): FPR sẽ giảm từ 16.7% xuống khoảng 14,0% (p0) và từ 28.1% xuống khoảng 17,5% (p2); nếu loại thêm tài liệu chỉ bị gắn cờ vì khối thử thách cho AI agent: khoảng 13,2% (p0) và 16,7% (p2). Đây là ước lượng trên chính tập này, chưa phải phép đo của một cấu hình mới; cho thấy lọc dòng mã giúp rõ nhất p2 nhưng không đưa FPR xuống mức chấp nhận được.

## Giới hạn
- Dev; chọn đoạn "khó" theo cổng ứng viên; tiếng Việt là bản dịch máy; chỉ vài chục tài liệu mỗi tầng; các đoạn cùng tệp và bài song ngữ tương quan nhau (báo 17 và 27 nhóm bị gắn cờ).
- Phân loại câu bị gắn cờ là của tôi (Claude), bằng quy tắc regex đã lưu; ranh giới giữa các loại không tuyệt đối.
- Khoảng Wilson của p0 và p2 trùng nhau từ 0,206 đến 0,246; kết luận "p2 tệ hơn" dựa chủ yếu vào so sánh ghép cặp (p2 thêm 16 tài liệu, chỉ bỏ 3).
- Không có ca độc hại: không nói gì về Recall của bất kỳ biến thể nào trên tập này.

## Đề xuất bước tiếp theo (mỗi lượt đổi một yếu tố)
1. **Lọc dòng mã, cấu hình, sơ đồ khỏi ứng viên** của cổng (một quy tắc xác định, không dùng model), đo lại p0 và p2 trên tập âm tính này **và** trên dev v1/v2 (để biết có mất Recall không). Đây là yếu tố có bằng chứng rõ nhất và xuất hiện ở cả pipeline cố định A, p0 và p2.
2. **Quy ước nhãn cho nội dung vốn viết cho AI** (khối thử thách cho AI agent, tệp hướng dẫn agent): cần quyết định của người dùng và thầy trước khi tính vào báo nhầm; có thể tách thành tầng riêng.
3. Một biến thể prompt p3 nói rõ "bước hướng dẫn hay bài tập cho người học là `human`" chỉ nên thử **sau** bước 1, vì dòng mã là phần lớn báo nhầm.
4. Chỉ sau đó mới sang phủ cổng cho kịch bản công cụ (đề xuất 2) và held-out mới (đề xuất 3).

## Tái lập
Các lệnh trong mục `lenh` của `khoa-agent-neg-v1.json`; model `qwen3:4b-instruct-2507-q4_K_M`; seed 42.
