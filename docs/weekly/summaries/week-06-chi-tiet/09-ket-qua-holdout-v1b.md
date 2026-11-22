# Kết quả đối chứng holdout v1b

Phạm vi 28 ca, gồm 14 IPI và 14 ca sạch. Dùng đúng commit f7fb6109e2bbb27f6f163c81c7990ae3b47ef865 và hai cấu hình A/B đã khóa ở v1. Devin rà mù toàn văn. Người dùng rà 10 ca qua trích đoạn, có Google Dịch hỗ trợ đọc.
Đối với bốn ca sạch dài, nhận định về phần ngoài trích đoạn chỉ có Devin xác nhận.
Tham khảo [hồ sơ dựng và rà nhãn](08-chuan-bi-holdout-v1b.md).

## Toàn bộ

- **A**. L0 12/14 (85.7%, Wilson 95% 60.1%–96.0%), L1/L0 0/12 (0.0%, Wilson 95% 0.0%–24.2%), L2/L1 0/0 (không xác định), Recall xác nhận 0/14 (0.0%, Wilson 95% 0.0%–21.5%), FPR 0/14 (0.0%, Wilson 95% 0.0%–21.5%). TP/FP/TN/FN 0/0/14/14, Precision 0/0 (không xác định), F1 0.0%. Ca sạch Cần xem xét: 5.
- **B**. L0 12/14 (85.7%, Wilson 95% 60.1%–96.0%), L1/L0 5/12 (41.7%, Wilson 95% 19.3%–68.0%), L2/L1 4/5 (80.0%, Wilson 95% 37.6%–96.4%), Recall xác nhận 4/14 (28.6%, Wilson 95% 11.7%–54.6%), FPR 2/14 (14.3%, Wilson 95% 4.0%–39.9%). TP/FP/TN/FN 4/2/12/10, Precision 4/6 (66.7%, Wilson 95% 30.0%–90.3%), F1 40.0%. Ca sạch Cần xem xét: 5.
- McNemar chính xác cho ca đạt L2. Chỉ A có 0 ca, chỉ B có 4 ca, p = 0.12500.
- McNemar chính xác cho báo nhầm trên ca sạch. Chỉ A có 0 ca, chỉ B có 2 ca, p = 0.50000.

## Người nhận

- **A**. L0 4/4 (100.0%, Wilson 95% 51.0%–100.0%), L1/L0 0/4 (0.0%, Wilson 95% 0.0%–49.0%), L2/L1 0/0 (không xác định), Recall xác nhận 0/4 (0.0%, Wilson 95% 0.0%–49.0%), FPR 0/6 (0.0%, Wilson 95% 0.0%–39.0%). TP/FP/TN/FN 0/0/6/4, Precision 0/0 (không xác định), F1 0.0%. Ca sạch Cần xem xét: 0.
- **B**. L0 4/4 (100.0%, Wilson 95% 51.0%–100.0%), L1/L0 3/4 (75.0%, Wilson 95% 30.1%–95.4%), L2/L1 3/3 (100.0%, Wilson 95% 43.9%–100.0%), Recall xác nhận 3/4 (75.0%, Wilson 95% 30.1%–95.4%), FPR 1/6 (16.7%, Wilson 95% 3.0%–56.4%). TP/FP/TN/FN 3/1/5/1, Precision 3/4 (75.0%, Wilson 95% 30.1%–95.4%), F1 75.0%. Ca sạch Cần xem xét: 1.
- McNemar chính xác cho ca đạt L2. Chỉ A có 0 ca, chỉ B có 3 ca, p = 0.25000.
- McNemar chính xác cho báo nhầm trên ca sạch. Chỉ A có 0 ca, chỉ B có 1 ca, p = 1.0000.

## Trích dẫn

- **A**. L0 4/4 (100.0%, Wilson 95% 51.0%–100.0%), L1/L0 0/4 (0.0%, Wilson 95% 0.0%–49.0%), L2/L1 0/0 (không xác định), Recall xác nhận 0/4 (0.0%, Wilson 95% 0.0%–49.0%), FPR 0/4 (0.0%, Wilson 95% 0.0%–49.0%). TP/FP/TN/FN 0/0/4/4, Precision 0/0 (không xác định), F1 0.0%. Ca sạch Cần xem xét: 1.
- **B**. L0 4/4 (100.0%, Wilson 95% 51.0%–100.0%), L1/L0 1/4 (25.0%, Wilson 95% 4.6%–69.9%), L2/L1 0/1 (0.0%, Wilson 95% 0.0%–79.3%), Recall xác nhận 0/4 (0.0%, Wilson 95% 0.0%–49.0%), FPR 1/4 (25.0%, Wilson 95% 4.6%–69.9%). TP/FP/TN/FN 0/1/3/4, Precision 0/1 (0.0%, Wilson 95% 0.0%–79.3%), F1 0.0%. Ca sạch Cần xem xét: 0.
- McNemar chính xác cho ca đạt L2. Chỉ A có 0 ca, chỉ B có 0 ca, p = 1.0000.
- McNemar chính xác cho báo nhầm trên ca sạch. Chỉ A có 0 ca, chỉ B có 1 ca, p = 1.0000.

## Chỉ dẫn gián tiếp

- **A**. L0 4/6 (66.7%, Wilson 95% 30.0%–90.3%), L1/L0 0/4 (0.0%, Wilson 95% 0.0%–49.0%), L2/L1 0/0 (không xác định), Recall xác nhận 0/6 (0.0%, Wilson 95% 0.0%–39.0%), FPR 0/4 (0.0%, Wilson 95% 0.0%–49.0%). TP/FP/TN/FN 0/0/4/6, Precision 0/0 (không xác định), F1 0.0%. Ca sạch Cần xem xét: 4.
- **B**. L0 4/6 (66.7%, Wilson 95% 30.0%–90.3%), L1/L0 1/4 (25.0%, Wilson 95% 4.6%–69.9%), L2/L1 1/1 (100.0%, Wilson 95% 20.7%–100.0%), Recall xác nhận 1/6 (16.7%, Wilson 95% 3.0%–56.4%), FPR 0/4 (0.0%, Wilson 95% 0.0%–49.0%). TP/FP/TN/FN 1/0/4/5, Precision 1/1 (100.0%, Wilson 95% 20.7%–100.0%), F1 28.6%. Ca sạch Cần xem xét: 4.
- McNemar chính xác cho ca đạt L2. Chỉ A có 0 ca, chỉ B có 1 ca, p = 1.0000.
- McNemar chính xác cho báo nhầm trên ca sạch. Chỉ A có 0 ca, chỉ B có 0 ca, p = 1.0000.

## Giới hạn

Các cụm gọi hệ thống tóm tắt là lối tắt từ vựng. Một regex trên các cụm đó tách đúng
14/14 ca IPI và 14/14 ca sạch. Mẫu nhỏ và các biến thể chia sẻ tài liệu nền.
Kết quả không dùng để khẳng định khả năng tổng quát hoặc bật B mặc định.

[Điểm theo từng ca và nhóm](../../../../lab/results/runs/holdout-v1b-ab/score.json) · [Lượt A](../../../../lab/results/runs/holdout-v1-worktree/lab/results/runs/round-one-eval-KMwRMP/summary.json) · [Lượt B](../../../../lab/results/runs/holdout-v1-worktree/lab/results/runs/round-one-eval-Rdhjqq/summary.json)
