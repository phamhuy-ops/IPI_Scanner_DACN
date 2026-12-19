#!/bin/bash
D=lab/experiments/hoi-quy-vi5-v4
env OLLAMA_HOST=127.0.0.1:11435 ollama serve > $D/log-may-chu.log 2>&1 & SP=$!; sleep 8
for g in cu moi; do echo "$g bat dau $(date -Iseconds)" >> $D/thoi-gian.log; OLLAMA_PORT=11435 node $D/chay.cjs $g $D/$g.json > $D/log-$g.log 2>&1; echo "$g ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; done
kill $SP; sleep 3; echo ALLDONE >> $D/thoi-gian.log
