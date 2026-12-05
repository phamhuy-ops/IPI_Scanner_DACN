#!/bin/bash
# Chạy theo khóa khoa-so-sanh-v11.json: B 3 lần rồi A 1 lần, nối tiếp. Gốc repo.
D=lab/experiments/holdout-v11-doc-lap-v1; M=data/manifests/holdout-v11.json; MD=qwen3:4b-instruct-2507-q4_K_M
for i in 1 2 3; do
  echo "B r$i bat dau $(date -Iseconds)" >> $D/thoi-gian-v11.log
  node lab/prototypes/agent-react/run.cjs --manifest $M --model $MD --chooser fixed --gate or2 --k 16 --prompt p3 --code-filter v3 --out $D/ket-qua-agent-v11-r$i.json > $D/log-agent-v11-r$i.log 2>&1 || echo "LOI B r$i" >> $D/thoi-gian-v11.log
  echo "B r$i ket thuc $(date -Iseconds)" >> $D/thoi-gian-v11.log
done
echo "A bat dau $(date -Iseconds)" >> $D/thoi-gian-v11.log
node lab/experiments/hoi-dong-ung-vien-oracle-v1/chay-ung-vien-tu-dong.cjs --model $MD --generator all --target ext --addressee ext --manifest $M --out $D/ket-qua-pipeline-v11.json > $D/log-pipeline-v11.log 2>&1 || echo "LOI A" >> $D/thoi-gian-v11.log
echo "A ket thuc $(date -Iseconds)" >> $D/thoi-gian-v11.log
echo ALLDONE >> $D/thoi-gian-v11.log
