#!/bin/bash
D=lab/experiments/hoi-quy-or3en-v1; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"
echo "or3en bat dau $(date -Iseconds)" >> $D/thoi-gian.log; node $D/chay-2tang-en.cjs --cong or3en --manifest data/manifests/hoi-quy-or3en.json $W --prompt 2tang --out $D/or3en.json > $D/log-or3en.log 2>&1; echo "or3en ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log
echo ALLDONE >> $D/thoi-gian.log
