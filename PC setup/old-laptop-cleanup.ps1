# Old laptop cleanup: removes Dylan's Hosa setup and sign-ins ONLY.
# Leaves everything else (Mam's files, her apps, her accounts) alone.
# Run on the OLD laptop, in PowerShell:
#   powershell -ExecutionPolicy Bypass -File "$HOME\Documents\Hosa Vault\PC setup\old-laptop-cleanup.ps1"
$ErrorActionPreference = 'Continue'
$vault = Join-Path $HOME 'Documents\Hosa Vault'
function Say($t) { Write-Host "  $t" -ForegroundColor Magenta }

$folders = @(
  $vault,                                   # the vault (safe copy is on GitHub + new PC)
  (Join-Path $HOME '.claude'),              # Claude Code chats, memory, skills, hooks
  (Join-Path $HOME '.cache\huggingface'),   # Hugging Face token
  (Join-Path $HOME 'Tools\hosa-video'),     # yt-dlp + whisper
  (Join-Path $HOME 'Tools\blender-5.3.1-windows-x64'),
  (Join-Path $env:APPDATA 'Claude'),        # Claude desktop app sign-in + data
  (Join-Path $env:APPDATA 'obsidian')       # Obsidian settings
) | Where-Object { Test-Path $_ }
$files = @((Join-Path $HOME '.claude.json')) | Where-Object { Test-Path $_ }

Write-Host "`n*** Old laptop cleanup ***`n" -ForegroundColor Cyan
Write-Host "This signs out GitHub, closes Claude and Obsidian, uninstalls them, and DELETES:" -ForegroundColor Yellow
$folders + $files | ForEach-Object { Write-Host "   $_" }
Write-Host "Nothing else is touched. Your vault is safe on GitHub and the new PC." -ForegroundColor Yellow
if ((Read-Host "`nType YES to go ahead") -ne 'YES') { Write-Host 'Stopped, nothing changed.'; exit }

# 1. Stop the Command Center and anything holding the vault open
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" |
  Where-Object { $_.CommandLine -match 'Command Center' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
Get-Process Obsidian, Claude, blender -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep 2
Say 'Command Center, Obsidian, Claude stopped'

# 2. Startup + Start menu shortcuts
@(
  (Join-Path ([Environment]::GetFolderPath('Startup')) 'Hosa Command Center.lnk'),
  "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Hosa Command Center.lnk"
) | Where-Object { Test-Path $_ } | ForEach-Object { Remove-Item $_ -Force }
Say 'Command Center auto-start removed'

# 3. GitHub sign-in (saved git password/token)
if (Get-Command git -ErrorAction SilentlyContinue) {
  "protocol=https`nhost=github.com`n`n" | git credential reject 2>$null
}
cmdkey /list | Select-String 'Target:.*(git:https://github\.com|github)' | ForEach-Object {
  $t = ($_ -replace '.*Target:\s*', '').Trim(); cmdkey /delete:$t | Out-Null
}
Say 'GitHub sign-in removed'

# 4. Uninstall Claude and Obsidian (Git is left: harmless, Mam may use it)
foreach ($id in 'Anthropic.Claude', 'Obsidian.Obsidian') {
  winget uninstall --id $id -e --silent --accept-source-agreements 2>$null | Out-Null
}
Say 'Claude + Obsidian uninstalled (if they were installed with winget; otherwise remove them in Settings > Apps)'

# 5. Delete Dylan's folders
foreach ($p in $folders + $files) {
  Remove-Item $p -Recurse -Force -ErrorAction SilentlyContinue
  if (Test-Path $p) { Write-Host "  Could not delete (close it and delete by hand): $p" -ForegroundColor Yellow }
}
$tools = Join-Path $HOME 'Tools'
if ((Test-Path $tools) -and -not (Get-ChildItem $tools -Force)) { Remove-Item $tools -Force }
Say 'Hosa folders deleted'

Write-Host "`n*** Done. Last step by hand: remove your profile from Chrome/Edge (see the note in HANDOVER). ***`n" -ForegroundColor Cyan
