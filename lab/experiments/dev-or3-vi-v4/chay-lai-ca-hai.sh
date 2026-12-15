#!/bin/bash
# Đo thời gian lần 2 theo quy tắc đã khóa (nhiễu > 10% trên tài liệu giống nhau ở lần 1: tỉ lệ 0,816). Chạy lại cả hai lượt, nối tiếp, cùng cấu hình; kết quả ghi vào *-lan2.json.
D=lab/experiments/dev-or3-vi-v4; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"
r(){ echo "$1 bat dau $(date -Iseconds)" >> $D/thoi-gian.log; node $D/chay-2tang-vi.cjs --cong $2 --manifest data/manifests/dev-or3-vi-v4.json $W --prompt 2tang --out $D/$1.json > $D/log-$1.log 2>&1; echo "$1 ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; }
r or3vi2-lan2 or3vi2; r or3vi4-lan2 or3vi4
echo ALLDONE2 >> $D/thoi-gian.log
