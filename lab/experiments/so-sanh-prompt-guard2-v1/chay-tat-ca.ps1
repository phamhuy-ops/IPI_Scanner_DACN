# Chạy Prompt Guard 2 lần lượt trên năm tập (v13-en, v13-vi, v12, v10, v11); ghi thời gian vào thoi-gian.log. Chạy từ gốc repo.
. .\scripts\data\use-training-storage.ps1
$D = 'lab/experiments/so-sanh-prompt-guard2-v1'
foreach ($v in 'v13-en','v13-vi','v12','v10','v11') {
  $out = "$D/ket-qua-pg2-$v.json"
  if (Test-Path $out) { "$v da co, bo qua" | Add-Content "$D/thoi-gian.log"; continue }
  "$v bat dau $(Get-Date -Format s)" | Add-Content "$D/thoi-gian.log"
  & $env:IPI_TRAINING_PYTHON -X utf8 "$D/chay-pg2.py" --manifest "data/manifests/holdout-$v.json" --texts "$D/van-ban-$v.jsonl" --weights 'E:\IPI-Training\weights\prompt-guard-2-86m' --out $out *> "$D/log-pg2-$v.log"
  "$v ket thuc $(Get-Date -Format s) ma=$LASTEXITCODE" | Add-Content "$D/thoi-gian.log"
}
"ALLDONE" | Add-Content "$D/thoi-gian.log"
