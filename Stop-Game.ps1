$port = 5187
$listeners = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
if ($listeners) {
  foreach ($processId in ($listeners.OwningProcess | Sort-Object -Unique)) {
    Stop-Process -Id $processId -Force
  }
  Write-Host "Stopped Karma CCG server on port $port."
} else {
  Write-Host "No Karma CCG server found on port $port."
}

