#!/bin/bash
# Chạy 8 lượt theo khoa-dev-hai-tang-v1.json, nối tiếp. Gốc repo. (Ollama phải đang chạy.)
D=lab/experiments/dev-hai-tang-v1; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"
r(){ echo "$1 bat dau $(date -Iseconds)" >> $D/thoi-gian.log; node $D/chay-2tang.cjs --cong or3 --manifest data/manifests/$2.json $W --prompt $3 --out $D/$1.json > $D/log-$1.log 2>&1; echo "$1 ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; }
r moi-p3 dev-hai-tang-v1 p3; r moi-2t dev-hai-tang-v1 2tang; r v2l-p3 dev-agent-v2-lanh-tinh p3; r v2l-2t dev-agent-v2-lanh-tinh 2tang
r v3-p3 dev-agent-v3 p3; r v3-2t dev-agent-v3 2tang; r lanh-p3 dev-gate-v1-lanh-tinh p3; r lanh-2t dev-gate-v1-lanh-tinh 2tang
echo ALLDONE >> $D/thoi-gian.log
