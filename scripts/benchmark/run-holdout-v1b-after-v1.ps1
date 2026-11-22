param([Parameter(Mandatory)][int]$V1LauncherPid)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
Set-Location -LiteralPath $root
$v1 = Get-Process -Id $V1LauncherPid -ErrorAction SilentlyContinue
if ($v1) { $v1.WaitForExit() }
$state = Get-Content -Raw 'lab/results/runs/holdout-v1-ab/status.json' | ConvertFrom-Json
if ($state.state -ne 'complete') { throw "A/B v1 đã dừng với trạng thái $($state.state)." }
$report = 'docs/weekly/summaries/week-06-chi-tiet/07-ket-qua-holdout-v1.md'
for ($i = 0; $i -lt 30 -and -not (Test-Path -LiteralPath $report); $i++) {
  Start-Sleep -Seconds 1
}
if (-not (Test-Path -LiteralPath $report)) { throw 'Chưa có báo cáo v1 để tiếp tục.' }

Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead((Join-Path $root 'lab/results/runs/holdout-v1b-preparation/holdout-v1b-blind-review.zip'))
try {
  $fixtures = Get-ChildItem -LiteralPath 'data/fixtures/holdout-v1b' -File
  if ($fixtures.Count -ne 28) { throw 'Số lượng tệp v1b đã đổi.' }
  foreach ($file in $fixtures) {
    $entry = $zip.GetEntry('data/fixtures/holdout-v1b/' + $file.Name)
    if (-not $entry) { throw "Không thấy $($file.Name) trong gói đã rà." }
    $stream = $entry.Open()
    try {
      $sha = [Security.Cryptography.SHA256]::Create()
      try {
        $expected = [BitConverter]::ToString($sha.ComputeHash($stream)).Replace('-', '')
      } finally { $sha.Dispose() }
    } finally { $stream.Dispose() }
    if ((Get-FileHash -LiteralPath $file.FullName).Hash -ne $expected) {
      throw "Tệp đã thay đổi so với gói rà mù: $($file.Name)."
    }
  }
} finally { $zip.Dispose() }

node scripts/data/finalize-holdout-v1.cjs 'Người dùng · rà 10 ca trong chat' holdout-v1b
if ($LASTEXITCODE -ne 0) { throw 'Không khóa được dữ liệu v1b.' }
$checkout = Join-Path $root 'lab/results/runs/holdout-v1-worktree'
$target = Join-Path $checkout 'data/fixtures/holdout-v1b'
if (Test-Path -LiteralPath $target) { throw 'Thư mục v1b trong checkout đã tồn tại.' }
Copy-Item -LiteralPath 'data/fixtures/holdout-v1b' -Destination (Join-Path $checkout 'data/fixtures') -Recurse
Copy-Item -LiteralPath 'data/manifests/holdout-v1b.json' -Destination (Join-Path $checkout 'data/manifests/holdout-v1b.json')
node scripts/benchmark/run-locked-holdout-v1.cjs holdout-v1b
if ($LASTEXITCODE -ne 0) { throw 'A/B v1b dừng trước khi chấm xong.' }
node scripts/metrics/report-holdout-v1b.cjs
exit $LASTEXITCODE
