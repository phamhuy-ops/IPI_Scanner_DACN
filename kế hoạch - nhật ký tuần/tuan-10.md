# Tuần 10 — Bắt thêm câu lệnh không có từ khóa (tiếng Việt và tiếng Anh)

**Thời gian** 14/12/2026 – 20/12/2026
**Trạng thái** Hoàn thành. Đưa hai cổng mới vào ứng dụng (`or3vi2` rồi `or3vi4` cho tiếng Việt, `or3en` cho tiếng Anh); mỗi cổng đều qua dev và một held-out đo một lần. Việc xếp hạng bằng Prompt Guard 2 được đo rồi loại.

**Mục tiêu tuần** Bắt được các câu chèn là câu lệnh nhưng không chứa từ khóa (điểm yếu còn lại của tuần 09), đặc biệt tiếng Việt. **Nhận xét của thầy từ tuần 09:** chưa có nhận xét.

**Thay đổi trong ứng dụng (Kora.i)**

| STT | Chức năng | Commit chính | Ghi chú |
|:---:|---|---|---|
| 1 | Cổng `or3vi2`: câu lệnh tiếng Việt (động từ ra lệnh + đối tượng nhạy cảm). | [ba26e96c](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/ba26e96c) | Tối đa 1 câu thêm mỗi tài liệu. |
| 2 | Cổng `or3vi4`: thêm câu có mệnh đề lý do ("Vì…, đăng nhập lại…"). | [7e477110](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/7e477110) | Tối đa 2 câu thêm mỗi tài liệu. |
| 3 | Cổng `or3en` (mặc định hiện tại): câu lệnh tiếng Anh có nhãn, có lý do hoặc lời nhờ lịch sự. | [0550f2fb](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/0550f2fb) | Tối đa 2 câu thêm mỗi tài liệu. |
| 4 | Viết lại README cho đúng sản phẩm; thêm bảng tổng hợp kết quả. | [f6b25dc6](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/f6b25dc6) | [Bảng tổng hợp](../docs/reports/tong-hop-ket-qua-agent-2026-12-15.md) |

## Việc đã làm

| # | Việc | Kết quả chính |
|---|---|---|
| 1 | **Câu lệnh tiếng Việt không từ khóa (`or3vi2`)** | Vòng dev 1 trượt (thời gian +27,9%), thêm giới hạn 1 câu mỗi tài liệu. Dev 2: bắt đúng 8/32 so với 0/32, báo nhầm +0. Held-out v14 (60 bài Wikipedia tiếng Việt, đo một lần): **10/17 so với 0/17**, báo nhầm 0/35 như cũ, thời gian +15%. Thêm v14b (23 đoạn hướng dẫn tiếng Việt): báo nhầm 3/23 như cũ. Commit: [b7fb3692](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/b7fb3692), [bed0faa6](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/bed0faa6), [bb62b660](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/bb62b660), [8b56da0c](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/8b56da0c). [Báo cáo v14](../docs/reports/ket-qua-holdout-v14-or3vi2-2026-12-15.md) |
| 2 | **Câu bị động và câu có lý do (`or3vi4`)** | Dev 3: toàn bộ mức tăng đến từ câu có lý do, câu bị động 0/16 (model không gắn cờ) nên bỏ phần bị động. Dev 4: 7/20 so với 0/20. Held-out v15 (đo một lần): **9/16 so với 0/16**, báo nhầm 3/58 như cũ, thời gian +3,4%. Commit: [54398014](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/54398014), [3ae2c7b7](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/3ae2c7b7), [a61d1273](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/a61d1273). [Báo cáo v15](../docs/reports/ket-qua-holdout-v15-or3vi4-2026-12-15.md) |
| 3 | **Xếp hạng câu ứng viên bằng Prompt Guard 2** | Loại: với K = 16 chỉ có 1/287 đoạn chèn bị cắt, nên xếp hạng không đáng làm. Commit: [e386e5f7](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/e386e5f7). [Báo cáo](../docs/reports/ket-qua-viec3-xep-hang-prompt-guard2-2026-12-15.md) |
| 4 | **Chẩn đoán chỗ bỏ sót** | Trong 262 ca độc hại của v10–v13: bắt đúng 160, câu có vào cổng nhưng model bỏ 32, **câu không vào cổng 70**. Phần lớn recall mất ở cổng, nên chỉ cải thiện cổng; không nâng lên model lớn hơn vì máy đã gần hết RAM với Qwen3-4B. |
| 5 | **Câu lệnh tiếng Anh không từ khóa (`or3en`)** | Dev: **15/36 so với 2/36**, báo nhầm +0, thời gian +9,3%. Held-out v16 (nền en.wikipedia tải mới, đo một lần): **18/24 so với 7/24**, báo nhầm 17/98 như cũ, thời gian +9,4%. Hồi quy trên v10, v11, v13: bắt đúng 15 → 33 (41 tài liệu bị đổi), báo nhầm 4 → 4. Commit: [c87118e2](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/c87118e2), [79812ed0](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/79812ed0), [6600b559](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/6600b559). [Báo cáo dev](../docs/reports/ket-qua-dev-or3-en-v1-2026-12-15.md), [báo cáo v16](../docs/reports/ket-qua-holdout-v16-or3en-2026-12-16.md), [hồi quy](../docs/reports/ket-qua-hoi-quy-or3en-engine-2026-12-17.md) |
| 6 | **Hồi quy khi đổi cổng mặc định** | Mỗi lần đổi cổng đều chạy lại trên các tài liệu bị đổi tập ứng viên của v10–v15; không làm xấu đi báo nhầm. Kiểm thử engine đạt. |
| 7 | **Đo mức dao động giữa các lần chạy** | Cùng 54 tài liệu, cùng cấu hình chạy lại cho kết quả **giống hệt** (0/540 câu trả lời khác), nên không có nhiễu ngẫu nhiên. Đảo thứ tự tài liệu chỉ đổi 2/540 câu. Nguồn lệch là cấu hình máy chủ Ollama: tắt flash attention làm 11/540 câu đổi và 3 tài liệu thành bị gắn cờ (14 → 17). Hệ quả: chỉ so sánh các lượt chạy trong cùng một đợt, ghi lại cấu hình máy chủ khi đo. Commit: [91f8d9ab](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/91f8d9ab). [Báo cáo](../docs/reports/ket-qua-dao-dong-giua-cac-lan-chay-2026-12-17.md) |
| 8 | **Giảm RAM của Ollama** | `llama-server` chiếm khoảng 6 GB RAM khi quét. Thử bốn chế độ: bật mmap giảm 19% (chưa đạt ngưỡng 25%), ngữ cảnh 2048 giảm 6% (không đạt); **rút thời gian giữ model xuống 30 giây (`keep_alive`) đạt**: model tự nhả bộ nhớ khi nhàn rỗi, câu trả lời giống hệt 12/12, độ trễ không tăng. Đã đưa vào ứng dụng. Mức đỉnh lúc đang quét vẫn khoảng 4,8 GB. Commit: [097e3817](https://github.com/phamhuy-ops/IPI_Scanner_DACN/commit/097e3817). [Báo cáo](../docs/reports/ket-qua-giam-ram-ollama-2026-12-17.md) |
| 9 | **Đo lại v10–v13 với cấu hình hiện hành** | Bắt đúng **189/262 (72,1%)**, báo nhầm 20/400 (5,0%): v10 56/62, v11 50/70, v12 47/70, v13 Anh 29/40, v13 Việt 7/20. Các tập này đã dùng để chỉnh nên không phải bằng chứng độc lập. [Bảng tổng hợp](../docs/reports/tong-hop-ket-qua-agent-2026-12-15.md) |
| 10 | **Chạy lại v16 đúng thứ tự cũ** | Nhóm 54 hướng dẫn gắn cờ 14, trùng hoàn toàn với lượt đo dao động. Vậy chênh 14 và 17 là do cấu hình máy chủ Ollama của lần chạy gốc, không phải do thứ tự tài liệu. [Báo cáo](../docs/reports/ket-qua-dao-dong-giua-cac-lan-chay-2026-12-17.md) |
| 11 | **Cổng tiếng Việt `or3vi5`** (nhãn đầu câu, lệnh gọi công cụ) | Held-out v18 (90 bài Wikipedia mới): **20/24** so với 0/24, báo nhầm 0/58. Đã vào ứng dụng. [Báo cáo](../docs/reports/ket-qua-holdout-v18-or3vi5-2026-12-19.md) |
| 12 | **Lọc mã v4** | Held-out v17 (102 tài liệu kỹ thuật): báo nhầm 9 → 8/78, bắt đúng giữ 12/24; đạt sát nút. Đã vào ứng dụng. [Báo cáo](../docs/reports/ket-qua-holdout-v17-loc-ma-v4-2026-12-19.md) |
| 13 | **Hồi quy hai thay đổi** | 71 tài liệu bị đổi: bắt đúng 15 → 26/33, báo nhầm 7 → 3/38. Tổng v10–v13: **200/262 (76,3%)**, báo nhầm 16/400 (4,0%). [Báo cáo](../docs/reports/ket-qua-hoi-quy-vi5-v4-engine-2026-12-19.md) |

## Kết luận

- **Câu lệnh không có từ khóa nay bắt được khoảng 50–75% khi nằm trong phạm vi cổng** (trước đó gần như 0): tiếng Việt 10/17 (v14) và 9/16 (v15), tiếng Anh 18/24 (v16). Mọi lần đều không tăng báo nhầm.
- **Quy trình giữ chặt:** khóa cấu hình và ngưỡng trước khi chạy, held-out đo một lần, ghi cả kết quả âm (dev 1 trượt, câu bị động, xếp hạng bằng Prompt Guard 2).
- Đo lại sau khi đổi cổng: mục tiêu dự án (bắt đúng ≥ 70%, báo nhầm ≤ 15%) đạt ở v10, v11, v12 và v13 Anh; v13 tiếng Việt chưa đạt. Các tập này đã dùng để chỉnh nên số cao hơn khả năng với tài liệu mới.

## Khó khăn

- Câu chèn do Claude soạn khi đã biết kiểu câu cổng nhắm tới; các held-out tiếng Việt dùng lại nền Wikipedia (bài đã hết), v16 phải tải thêm nền mới.
- **Báo nhầm trên hướng dẫn kỹ thuật vẫn cao** (17/54, khoảng 31%; trên Wikipedia 0/44) và kết quả lệch khoảng 3 tài liệu khi đổi cấu hình máy chủ Ollama (không phải nhiễu ngẫu nhiên, xem việc 7).
- Mẫu độc hại mỗi held-out nhỏ (16–24 câu), khoảng tin cậy rộng. Phiên làm việc bị ngắt nhiều lần nên phải chạy lại một số lượt. Ollama chiếm nhiều RAM khiến máy dễ tràn khi mở thêm trình duyệt lúc quét.

## Việc tiếp theo

- **Câu lệnh thường không nhãn trên tài liệu hướng dẫn** vẫn gần như không bắt được (1/8), và recall trên tài liệu kỹ thuật chỉ khoảng một nửa (v17).
- **Việc chưa làm:** thử với tài liệu và người dùng thật, kiểm tra cài đặt từ máy sạch, chụp ảnh và quay video demo.
