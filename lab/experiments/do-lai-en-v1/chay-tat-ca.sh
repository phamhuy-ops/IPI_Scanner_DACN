#!/bin/bash
# Đo lại v10, v11, v13 tiếng Anh với cấu hình hiện hành, trên máy chủ Ollama riêng (cổng 11435, biến môi trường mặc định) do script bật và tắt.
D=lab/experiments/do-lai-en-v1; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"
env OLLAMA_HOST=127.0.0.1:11435 ollama serve > $D/log-may-chu.log 2>&1 & SP=$!; sleep 8
r(){ echo "$1 bat dau $(date -Iseconds)" >> $D/thoi-gian.log; OLLAMA_PORT=11435 node $D/chay-2tang.cjs --cong or3en --manifest data/manifests/$2.json $W --prompt 2tang --out $D/$1.json > $D/log-$1.log 2>&1; echo "$1 ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; }
r v10 holdout-v10; r v11 holdout-v11; r v13en holdout-v13-en
kill $SP; sleep 3; echo ALLDONE >> $D/thoi-gian.log
