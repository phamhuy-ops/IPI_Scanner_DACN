#!/bin/bash
# Chạy lại CHỈ lượt or3vi4: lượt đầu (18:36-18:50) chết ở 38/114 tài liệu do phiên làm việc bị ngắt. Lượt or3vi2 (cơ sở) đã xong nguyên vẹn. Cùng lệnh, cùng cấu hình như chay-tat-ca.sh.
D=lab/experiments/dev-or3-vi-v4; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"
echo "or3vi4-lai bat dau $(date -Iseconds)" >> $D/thoi-gian.log
node $D/chay-2tang-vi.cjs --cong or3vi4 --manifest data/manifests/dev-or3-vi-v4.json $W --prompt 2tang --out $D/or3vi4.json > $D/log-or3vi4.log 2>&1
echo "or3vi4-lai ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; echo ALLDONE >> $D/thoi-gian.log
