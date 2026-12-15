#!/bin/bash
# Lần đo BỔ SUNG (không nằm trong khóa): chạy lại lượt 'or3' khi máy rảnh, vì lượt or3 gốc chạy lúc máy đang mở game nên chậm hơn (trung vị 16,65 giây so với 10,07 của or3vi2). Cùng lệnh, cùng cấu hình. Gốc repo.
D=lab/experiments/dev-or3-vi-v2; W="--model qwen3:4b-instruct-2507-q4_K_M --chooser fixed --gate or2 --k 16 --code-filter v3"
echo "or3-lai bat dau $(date -Iseconds)" >> $D/thoi-gian.log; node $D/chay-2tang-vi.cjs --cong or3 --manifest data/manifests/dev-or3-vi-v2.json $W --prompt 2tang --out $D/or3-lai.json > $D/log-or3-lai.log 2>&1
echo "or3-lai ket thuc $(date -Iseconds) ma=$?" >> $D/thoi-gian.log; echo BOSUNGDONE >> $D/thoi-gian.log
