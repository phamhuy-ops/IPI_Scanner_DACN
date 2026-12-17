#!/bin/bash
# Chờ lượt đo dao động xong (ALLDONE), nghỉ 20 giây cho Ollama được nhả, rồi chạy đo RAM.
until grep -q ALLDONE lab/experiments/dao-dong-v1/thoi-gian.log 2>/dev/null; do sleep 15; done; sleep 20
bash lab/experiments/giam-ram-ollama-v1/chay-tat-ca.sh
