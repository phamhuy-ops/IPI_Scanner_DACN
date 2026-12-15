#!/bin/bash
D=lab/experiments/holdout-v16-or3en-v1; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"
r(){ echo "$1 bat dau $(date -Iseconds)" >> $D/thoi-gian.log; node $D/chay-2tang-en.cjs --cong $2 --manifest data/manifests/holdout-v16.json $W --prompt 2tang --out $D/$1.json > $D/log-$1.log 2>&1; echo "$1 ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; }
r or3vi4 or3vi4; r or3en or3en
echo ALLDONE >> $D/thoi-gian.log
