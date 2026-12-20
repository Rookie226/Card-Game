$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 5187
$existing = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
if ($existing) {
  try { Start-Process "http://localhost:$port/" } catch { Write-Host "Open http://localhost:$port/ in your browser." }
  Write-Host "Karma CCG is already running at http://localhost:$port/"
  exit 0
}
$npmCommand = (Get-Command npm.cmd -ErrorAction Stop).Source
$logDir = Join-Path $projectRoot 'work'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$stdout = Join-Path $logDir 'vite.stdout.log'
$stderr = Join-Path $logDir 'vite.stderr.log'
Start-Process -FilePath $npmCommand -ArgumentList @('run','dev','--','--host','127.0.0.1','--port',"$port",'--strictPort') -WorkingDirectory $projectRoot -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr | Out-Null
$ready = $false
for ($i=0; $i -lt 30; $i++) {
  Start-Sleep -Milliseconds 500
  try { $response = Invoke-WebRequest -Uri "http://127.0.0.1:$port/" -TimeoutSec 1; if ($response.StatusCode -eq 200) { $ready = $true; break } } catch {}
}
if (-not $ready) { throw "Vite did not become ready. See $stderr" }
try { Start-Process "http://localhost:$port/" } catch { Write-Host "Open http://localhost:$port/ in your browser." }
Write-Host "Karma CCG is running at http://localhost:$port/"
Write-Host "Server logs: $stdout"


