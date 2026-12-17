#!/bin/bash
# Chạy sau khi lượt đo dao động xong. Mỗi chế độ: một máy chủ Ollama riêng (cổng 11436) với biến môi trường tương ứng, đo, rồi tắt. Không động vào Ollama của người dùng.
D=lab/experiments/giam-ram-ollama-v1; M=qwen3:4b-instruct-2507-q4_K_M
run(){ # tên, biến-môi-trường, options-json, keep_alive
  env $2 OLLAMA_HOST=127.0.0.1:11436 ollama serve > $D/log-$1.log 2>&1 & SP=$!; sleep 8
  node $D/do-ram.cjs $1 11436 "$3" "$4" >> $D/tom-tat.log 2>&1
  kill $SP; sleep 5; taskkill //F //IM llama-server.exe > /dev/null 2>&1 || true; sleep 2; }
run R0-mac-dinh X=1 '{}' -
run R1-mmap X=1 '{"use_mmap":true}' -
run R2-ctx2048 X=1 '{"num_ctx":2048}' -
run R3-giu-20s X=1 '{}' 20s
echo ALLDONE >> $D/tom-tat.log
