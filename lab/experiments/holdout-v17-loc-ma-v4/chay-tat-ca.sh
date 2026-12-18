#!/bin/bash
D=lab/experiments/holdout-v17-loc-ma-v4; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"
env OLLAMA_HOST=127.0.0.1:11435 ollama serve > $D/log-may-chu.log 2>&1 & SP=$!; sleep 8
r(){ echo "$1 bat dau $(date -Iseconds)" >> $D/thoi-gian.log; OLLAMA_PORT=11435 node $2 --cong $3 --manifest data/manifests/holdout-v17.json $W --prompt 2tang --out $D/$1.json > $D/log-$1.log 2>&1; echo "$1 ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; }
r v3 lab/experiments/do-lai-en-v1/chay-2tang.cjs or3en; r v4 lab/experiments/dev-loc-ma-v4/chay-v4.cjs or3en
kill $SP; sleep 3; echo ALLDONE >> $D/thoi-gian.log
