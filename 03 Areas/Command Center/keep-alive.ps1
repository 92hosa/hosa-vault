# Runs the server and restarts it if it ever stops. Used by the Windows startup shortcut.
$log = Join-Path $PSScriptRoot 'server.log'
while ($true) {
  try { & (Join-Path $PSScriptRoot 'serve.ps1') *>> $log } catch { "$(Get-Date -f s) CRASH: $($_.Exception.Message)" | Add-Content $log }
  "$(Get-Date -f s) server stopped, restarting" | Add-Content $log
  if ((Get-Item $log).Length -gt 1MB) { Remove-Item $log }
  Start-Sleep -Seconds 3
}
