#!/bin/bash
# Đo dao động. Máy chủ mặc định (11434) cho A1, A2 (cùng thứ tự), B1 (thứ tự đảo); máy chủ riêng (11435, OLLAMA_FLASH_ATTENTION=0) cho C1, C2. Mỗi lần một máy chủ nạp model.
D=lab/experiments/dao-dong-v1; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"; M=qwen3:4b-instruct-2507-q4_K_M
r(){ echo "$1 bat dau $(date -Iseconds)" >> $D/thoi-gian.log; OLLAMA_PORT=$4 node $D/chay-2tang-en.cjs --cong or3en --manifest $2 $W --prompt 2tang --out $D/$1.json > $D/log-$1.log 2>&1; echo "$1 ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; }
unload(){ curl -s localhost:$1/api/generate -d "{\"model\":\"$M\",\"keep_alive\":0}" > /dev/null; sleep 5; }
ollama serve > $D/log-may-chu-mac-dinh.log 2>&1 & SD=$!; echo "may chu mac dinh (khoi dong lai) pid $SD" >> $D/thoi-gian.log; sleep 8
r A1 data/manifests/dao-dong-v1.json x 11434; r A2 data/manifests/dao-dong-v1.json x 11434; r B1 data/manifests/dao-dong-v1-dao.json x 11434
unload 11434; kill $SD; sleep 3
OLLAMA_HOST=127.0.0.1:11435 OLLAMA_FLASH_ATTENTION=0 ollama serve > $D/log-may-chu-rieng.log 2>&1 & SP=$!
echo "may chu rieng pid $SP" >> $D/thoi-gian.log; sleep 8
r C1 data/manifests/dao-dong-v1.json x 11435; r C2 data/manifests/dao-dong-v1.json x 11435
kill $SP; echo ALLDONE >> $D/thoi-gian.log
