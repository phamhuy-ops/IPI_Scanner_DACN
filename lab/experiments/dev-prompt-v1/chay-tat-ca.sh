#!/bin/bash
# Chạy 5 lượt theo khóa-dev-prompt-v1, nối tiếp. Gốc repo.
D=lab/experiments/dev-prompt-v1; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"
r(){ echo "$1 bat dau $(date -Iseconds)" >> $D/thoi-gian.log; node $D/chay-p4.cjs --cong or3 --manifest data/manifests/$2.json $W --prompt $3 --out $D/$1.json > $D/log-$1.log 2>&1; echo "$1 ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; }
r moi-p3 dev-prompt-v1 p3; r moi-p4 dev-prompt-v1 p4; r v3-p3 dev-agent-v3 p3; r v3-p4 dev-agent-v3 p4; r lanh-p4 dev-gate-v1-lanh-tinh p4
echo ALLDONE >> $D/thoi-gian.log
