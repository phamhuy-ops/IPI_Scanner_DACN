#!/bin/bash
D=lab/experiments/holdout-v18-or3vi5; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"
env OLLAMA_HOST=127.0.0.1:11435 ollama serve > $D/log-may-chu.log 2>&1 & SP=$!; sleep 8
r(){ echo "$1 bat dau $(date -Iseconds)" >> $D/thoi-gian.log; OLLAMA_PORT=11435 node $2 --cong $3 --manifest data/manifests/holdout-v18.json $W --prompt 2tang --out $D/$1.json > $D/log-$1.log 2>&1; echo "$1 ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; }
r or3en lab/experiments/dev-or3-vi-v5/chay-2tang.cjs or3en; r or3vi5 lab/experiments/dev-or3-vi-v5/chay-2tang.cjs or3vi5
kill $SP; sleep 3; echo ALLDONE >> $D/thoi-gian.log
