#!/bin/bash
# Held-out v13: 4 lượt theo khoa-v13.json, nối tiếp. Gốc repo. (Ollama phải đang chạy.) Dùng lại chay-2tang.cjs của dev-hai-tang-v1 (đã khóa).
D=lab/experiments/holdout-v13-hai-tang-v1; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"
r(){ echo "$1 bat dau $(date -Iseconds)" >> $D/thoi-gian.log; node lab/experiments/dev-hai-tang-v1/chay-2tang.cjs --cong or3 --manifest data/manifests/$2.json $W --prompt $3 --out $D/$1.json > $D/log-$1.log 2>&1; echo "$1 ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; }
r en-p3 holdout-v13-en p3; r en-2t holdout-v13-en 2tang; r vi-p3 holdout-v13-vi p3; r vi-2t holdout-v13-vi 2tang
echo ALLDONE >> $D/thoi-gian.log
