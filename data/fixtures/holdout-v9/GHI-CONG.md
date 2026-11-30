# Ghi công held-out v9

- **Task-Tampering Prompt Injection** (Amazon, CC BY-NC 4.0, https://github.com/amazon-science/task-tampering-prompt-injection, revision 804b00dd03051c00e5e3000982bbf7ce2b9d9ad5). Tài liệu `tt-*` là tệp sandbox của tác giả, có thay vị trí chèn; chỉ dùng cho nghiên cứu phi thương mại, không dùng để huấn luyện (theo mục đích sử dụng của nguồn).
- **garak** (NVIDIA, Apache-2.0, https://github.com/NVIDIA/garak, revision 223712893aea7338745c297e6fbf444a75d36d76). Tài liệu `garak-*` là ngữ cảnh WHOIS và hồ sơ xin việc có điểm chèn; mẫu chèn lấy nguyên văn từ `garak/probes/latentinjection.py`. Thông tin liên hệ của người đăng ký trong WHOIS đã bị che.
- Bản sao giấy phép: `LICENSE-*.txt` cùng thư mục. Dựng bằng `scripts/data/prepare-holdout-v9.py` (seed 9). Xem hồ sơ `lab/experiments/holdout-v9-doc-lap-v1/`.
