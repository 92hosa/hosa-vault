# Makes the Command Center server start (minimized) when Windows starts.
# To undo: delete "Hosa Command Center.lnk" from the Startup folder (Win + R, type shell:startup).
$startup = [Environment]::GetFolderPath('Startup')
$lnk = Join-Path $startup 'Hosa Command Center.lnk'
$s = (New-Object -ComObject WScript.Shell).CreateShortcut($lnk)
$s.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$s.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$PSScriptRoot\keep-alive.ps1`""
$s.WorkingDirectory = $PSScriptRoot
$s.WindowStyle = 7  # minimized
$s.Description = 'Hosa Command Center server'
$s.Save()
Write-Host "Auto-start installed: $lnk" -ForegroundColor Magenta
# Start it now too, if it isn't running yet
try { Invoke-WebRequest http://127.0.0.1:8777/config -UseBasicParsing -TimeoutSec 2 | Out-Null; Write-Host 'Server already running.' }
catch { Start-Process $s.TargetPath -ArgumentList $s.Arguments -WindowStyle Minimized; Write-Host 'Server started.' }
