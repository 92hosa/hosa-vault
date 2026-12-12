# Hosa new-PC setup. Run once on the new PC, after the vault is cloned:
#   powershell -ExecutionPolicy Bypass -File "PC setup\setup.ps1"
# Safe to run again: it skips what is already there.
# What it does:
#   1. Puts Claude's own skill, usage-saver hook, settings and memory in place
#   2. Fixes old laptop paths if the vault or user folder moved
#   3. Command Center: tv.json, starts with Windows, Ctrl+Alt+H shortcut
#   4. Tools: yt-dlp, whisper (video-learner) and Blender 5.3.1 (Arena Rush)
param(
  [string]$ClaudeHome = (Join-Path $HOME '.claude'),
  [string]$ToolsDir   = (Join-Path $HOME 'Tools'),
  [switch]$SkipDownloads,
  [switch]$SkipCommandCenter
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$utf8 = New-Object System.Text.UTF8Encoding($false)
$Here  = $PSScriptRoot
$Vault = Split-Path -Parent $Here
function Say($t) { Write-Host "  $t" -ForegroundColor Magenta }
function Save-Text($path, $text) { [IO.File]::WriteAllText($path, $text, $utf8) }

Write-Host "`n*** Hosa PC setup ***  vault: $Vault`n" -ForegroundColor Cyan

# ---------- 1. Claude: skill, hook, settings, memory ----------
New-Item -ItemType Directory -Force -Path "$ClaudeHome\skills", "$ClaudeHome\hooks" | Out-Null
Copy-Item "$Here\claude\skills\*" "$ClaudeHome\skills" -Recurse -Force
Copy-Item "$Here\claude\hooks\shrink.ps1" "$ClaudeHome\hooks\shrink.ps1" -Force
Say 'video-learner skill + usage-saver hook copied'

$sp = Join-Path $ClaudeHome 'settings.json'
$set = if (Test-Path $sp) { Get-Content $sp -Raw | ConvertFrom-Json } else { New-Object psobject }
$hookCmd = 'powershell -NoProfile -ExecutionPolicy Bypass -File "' + ($ClaudeHome -replace '\\', '/') + '/hooks/shrink.ps1"'
$entry = [pscustomobject]@{ matcher = 'Bash'; hooks = @([pscustomobject]@{ type = 'command'; command = $hookCmd; timeout = 15 }) }
if (-not $set.hooks) { $set | Add-Member -NotePropertyName hooks -NotePropertyValue (New-Object psobject) -Force }
$others = @($set.hooks.PreToolUse | Where-Object { $_ -and ($_.hooks.command -notmatch 'shrink\.ps1') })
$set.hooks | Add-Member -NotePropertyName PreToolUse -NotePropertyValue (@($others) + $entry) -Force
Save-Text $sp ($set | ConvertTo-Json -Depth 20)
Say 'settings.json: usage-saver hook on'

$slug = $Vault -replace '[:\\/ ]', '-'
$mem = Join-Path $ClaudeHome "projects\$slug\memory"
New-Item -ItemType Directory -Force -Path $mem | Out-Null
foreach ($f in Get-ChildItem "$Here\claude\memory" -File) {
  $dest = Join-Path $mem $f.Name
  if (-not (Test-Path $dest)) { Copy-Item $f.FullName $dest }
}
Say "memory in place ($mem)"

# ---------- 2. Fix old laptop paths if anything moved ----------
$oldVault = 'C:\Users\dylan\Documents\Hosa Vault'
$oldHome  = 'C:\Users\dylan'
$newHome  = Split-Path -Parent $ClaudeHome
function Variants($p) {
  $f = $p -replace '\\', '/'
  $g = '/' + $f.Substring(0, 1).ToLower() + $f.Substring(2)   # /c/Users/...
  @($p, ($p -replace '\\', '\\'), $f, $g)
}
$pairs = @()
$ov = Variants $oldVault; $nv = Variants $Vault
$oh = Variants $oldHome;  $nh = Variants $newHome
for ($i = 0; $i -lt 4; $i++) { $pairs += , @($ov[$i], $nv[$i]) }
for ($i = 0; $i -lt 4; $i++) { $pairs += , @($oh[$i], $nh[$i]) }
if ($Vault -ne $oldVault -or $newHome -ne $oldHome) {
  $files = @(
    "$Vault\.claude\launch.json", "$Vault\.claude\settings.json",
    "$Vault\03 Areas\Arena Rush game\CLAUDE.md", "$Vault\03 Areas\Arena Rush game\tools\save-hf-token.ps1",
    "$ClaudeHome\skills\video-learner\SKILL.md", "$Here\claude\scheduled-tasks\scout-post-morning-draft.md"
  ) | Where-Object { Test-Path $_ }
  foreach ($file in $files) {
    $t = [IO.File]::ReadAllText($file); $o = $t
    # two passes via placeholders, so a new path that contains the old one is never replaced twice
    for ($i = 0; $i -lt $pairs.Count; $i++) { $t = $t.Replace($pairs[$i][0], "<<HOSA$i>>") }
    for ($i = 0; $i -lt $pairs.Count; $i++) { $t = $t.Replace("<<HOSA$i>>", $pairs[$i][1]) }
    if ($t -ne $o) { Save-Text $file $t; Say "paths fixed: $(Split-Path -Leaf $file)" }
  }
} else { Say 'paths: same as the laptop, nothing to fix' }

# Git identity for the vault backups (a fresh clone doesn't carry it)
if (Get-Command git -ErrorAction SilentlyContinue) {
  if (-not (git -C $Vault config user.email)) {
    git -C $Vault config user.name 'Dylan'
    git -C $Vault config user.email '92hosa@users.noreply.github.com'
  }
  Say 'git backup identity set'
}

# ---------- 3. Command Center ----------
if (-not $SkipCommandCenter) {
  $cc = "$Vault\03 Areas\Command Center"
  if (-not (Test-Path "$cc\tv.json")) {
    Save-Text "$cc\tv.json" "{`n    `"bed_ip`":  `"192.168.1.1`",`n    `"spotify_client_id`":  `"ab301145b2e8469a8d1fbb282032d493`"`n}"
    Say 'tv.json made (bedroom TV + Spotify app)'
  }
  & "$cc\install-autostart.ps1"
  $w = New-Object -ComObject WScript.Shell
  $l = $w.CreateShortcut("$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Hosa Command Center.lnk")
  $l.TargetPath = "$env:SystemRoot\explorer.exe"; $l.Arguments = 'http://127.0.0.1:8777'; $l.Hotkey = 'Alt+Ctrl+H'
  $l.Description = 'Open Hosa Command Center'; $l.Save()
  Say 'Command Center: starts with Windows, Ctrl+Alt+H opens it'
}

# ---------- 4. Tools ----------
$hv = Join-Path $ToolsDir 'hosa-video'
New-Item -ItemType Directory -Force -Path $hv | Out-Null
Copy-Item "$Here\tools\ocr-video.ps1" $hv -Force
if (-not (Test-Path "$hv\whisper\Release\whisper-cli.exe")) {
  Expand-Archive "$Here\tools\whisper.zip" "$hv\whisper" -Force; Say 'whisper unpacked'
}
function Get-File($url, $out) {
  if (Test-Path $out) { return }
  Say "downloading $(Split-Path -Leaf $out) ..."
  & curl.exe -sSfL -o "$out.part" $url
  if ($LASTEXITCODE -ne 0) { throw "Download failed: $url" }
  Move-Item "$out.part" $out -Force
}
if (-not $SkipDownloads) {
  Get-File 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe' "$hv\yt-dlp.exe"
  Get-File 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin' "$hv\ggml-base.en.bin"
  $bl = Join-Path $ToolsDir 'blender-5.3.1-windows-x64'
  if (-not (Test-Path "$bl\blender.exe")) {
    $zip = Join-Path $ToolsDir 'blender.zip'
    Get-File 'https://download.blender.org/release/Blender5.3/blender-5.3.1-windows-x64.zip' $zip
    Say 'unpacking Blender (a few minutes) ...'
    Expand-Archive $zip $ToolsDir -Force; Remove-Item $zip
    if (-not (Test-Path "$bl\blender.exe")) { Write-Host "  Blender unpacked to a different folder: tell Claude so it can fix the path." -ForegroundColor Yellow }
  }
  Say 'tools ready'
}

Write-Host "`n*** Done. Now open Claude (Code tab) on this vault and say: `"new PC, carry on`"`n" -ForegroundColor Cyan
