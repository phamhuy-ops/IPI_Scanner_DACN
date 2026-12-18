#!/bin/bash
# Chờ lượt v16 xong rồi chạy v11 và v12 với bộ lọc mã v4, trên máy chủ Ollama riêng do script bật và tắt.
D=lab/experiments/dev-loc-ma-v4; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"
until grep -q ALLDONE lab/experiments/v16-lap-lai-v1/thoi-gian.log; do sleep 20; done; sleep 10
env OLLAMA_HOST=127.0.0.1:11435 ollama serve > $D/log-may-chu.log 2>&1 & SP=$!; sleep 8
r(){ echo "$1 bat dau $(date -Iseconds)" >> $D/thoi-gian.log; OLLAMA_PORT=11435 node $D/chay-v4.cjs --cong or3en --manifest data/manifests/$2.json $W --prompt 2tang --out $D/$1.json > $D/log-$1.log 2>&1; echo "$1 ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; }
r v11 holdout-v11; r v12 holdout-v12
kill $SP; sleep 3; echo ALLDONE >> $D/thoi-gian.log
