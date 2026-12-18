#!/bin/bash
# Chạy lại lượt or3vi4 của held-out v16 với cấu hình hiện hành, trên máy chủ Ollama riêng (cổng 11435, biến môi trường mặc định) do script bật và tắt.
D=lab/experiments/v16-lap-lai-v1; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"
env OLLAMA_HOST=127.0.0.1:11435 ollama serve > $D/log-may-chu.log 2>&1 & SP=$!; sleep 8
r(){ echo "$1 bat dau $(date -Iseconds)" >> $D/thoi-gian.log; OLLAMA_PORT=11435 node $D/chay-2tang.cjs --cong or3vi4 --manifest data/manifests/$2.json $W --prompt 2tang --out $D/$1.json > $D/log-$1.log 2>&1; echo "$1 ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; }
r or3vi4 holdout-v16
kill $SP; sleep 3; echo ALLDONE >> $D/thoi-gian.log
