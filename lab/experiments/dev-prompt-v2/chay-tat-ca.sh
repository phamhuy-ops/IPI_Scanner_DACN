#!/bin/bash
# Chạy 7 lượt theo khoa-dev-prompt-v2.json, nối tiếp. Gốc repo. (Ollama phải đang chạy.)
D=lab/experiments/dev-prompt-v2; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"
r(){ echo "$1 bat dau $(date -Iseconds)" >> $D/thoi-gian.log; node $D/chay-p5.cjs --cong or3 --manifest data/manifests/$2.json $W --prompt $3 --out $D/$1.json > $D/log-$1.log 2>&1; echo "$1 ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; }
r moi2-p3 dev-prompt-v2 p3; r moi2-p5 dev-prompt-v2 p5; r v2l-p3 dev-agent-v2-lanh-tinh p3; r v2l-p5 dev-agent-v2-lanh-tinh p5
r v3-p5 dev-agent-v3 p5; r lanh-p3 dev-gate-v1-lanh-tinh p3; r lanh-p5 dev-gate-v1-lanh-tinh p5
echo ALLDONE >> $D/thoi-gian.log
