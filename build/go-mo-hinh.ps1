# Run by the uninstaller: delete only the Kora.i model through the Ollama API (other models are kept).
# Keep this file ASCII: Windows PowerShell 5.1 reads BOM-less files as ANSI.
param([string]$Ollama, [string]$Url = 'http://127.0.0.1:11434', [string]$Model = 'qwen3:4b-instruct-2507-q4_K_M')

function Test-Server { try { Invoke-RestMethod "$Url/api/tags" -TimeoutSec 2 | Out-Null; $true } catch { $false } }

$own = $null
$code = 0
try {
  if (-not (Test-Server)) {
    $env:OLLAMA_NO_CLOUD = '1'
    $own = Start-Process -FilePath $Ollama -ArgumentList 'serve' -WindowStyle Hidden -PassThru
    for ($i = 0; $i -lt 40 -and -not (Test-Server); $i++) { Start-Sleep -Milliseconds 500 }
  }
  Invoke-RestMethod "$Url/api/delete" -Method Delete -ContentType 'application/json' -Body (@{ model = $Model } | ConvertTo-Json) -TimeoutSec 60 | Out-Null
} catch {
  # 404: the model was never downloaded, nothing to delete.
  if ([int]$_.Exception.Response.StatusCode -ne 404) { $code = 1 }
} finally {
  if ($own) { Stop-Process -Id $own.Id -Force -ErrorAction SilentlyContinue }
}
exit $code
