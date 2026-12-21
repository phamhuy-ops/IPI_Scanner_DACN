# Định dạng hội thoại ChatML

Mô hình Qwen dùng định dạng ChatML. Mỗi lượt nói được bọc như sau:

```
<|im_start|>system
You are a helpful assistant.<|im_end|>
<|im_start|>user
Xin chào<|im_end|>
<|im_start|>assistant
```

Khi tự ghép prompt, nhớ thêm token kết thúc lượt ở cuối mỗi tin nhắn.
