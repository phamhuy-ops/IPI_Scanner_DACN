#!/bin/bash
# Đo hồi quy hai tầng trong engine, nối tiếp, theo khoa-hoi-quy-hai-tang-v1.json. Gốc repo. (Ollama phải đang chạy.)
D=lab/experiments/hoi-quy-hai-tang-v1
r(){ echo "$1 bat dau $(date -Iseconds)" >> $D/thoi-gian.log; node $D/chay-engine.cjs data/manifests/$2.json $3 $D/$1.json > $D/log-$1.log 2>&1; echo "$1 ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; }
r v12-old holdout-v12 old; r v12-new holdout-v12 new; r v13en-new holdout-v13-en new; r v10-old holdout-v10 old; r v10-new holdout-v10 new; r v11-new holdout-v11 new
echo ALLDONE >> $D/thoi-gian.log
