# Saves a short log of the current Claude session into the vault.
# Runs automatically after every Claude reply (Stop hook). Costs no Claude usage.
# Output: 09 Records/Session logs/<date> <session>.md (overwritten as the session goes on)
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false)
[Console]::InputEncoding = $utf8
$stdin = [Console]::In.ReadToEnd()
$start = $stdin.IndexOf('{')
if ($start -lt 0) { exit 0 }
$payload = $stdin.Substring($start) | ConvertFrom-Json
$transcript = $payload.transcript_path
if (-not $transcript -or -not (Test-Path -LiteralPath $transcript)) { exit 0 }

$vault = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$outDir = Join-Path $vault '09 Records\Session logs'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

function Clean([string]$t, [int]$max) {
  $t = [regex]::Replace($t, '(?s)<system-reminder>.*?</system-reminder>', '')
  $t = [regex]::Replace($t, '(?s)<(local-command|command)-[a-z]+>.*?</\1-[a-z]+>', '')
  $t = ($t -replace '\s+', ' ').Trim()
  if ($t.Length -gt $max) { $t = $t.Substring(0, $max) + ' ...' }
  return $t
}

$lines = New-Object System.Collections.Generic.List[string]
$first = $null
foreach ($raw in [IO.File]::ReadAllLines($transcript, $utf8)) {
  if (-not $raw.Trim()) { continue }
  try { $o = $raw | ConvertFrom-Json } catch { continue }
  if (-not $o.message -or $o.isMeta) { continue }
  if (-not $first -and $o.timestamp) { $first = [datetime]$o.timestamp }
  $c = $o.message.content
  $texts = @()
  if ($c -is [string]) { $texts = @($c) }
  else { foreach ($b in $c) { if ($b.type -eq 'text' -and $b.text) { $texts += $b.text } } }
  foreach ($t in $texts) {
    if ($o.type -eq 'user') {
      if ($t -match '^\s*(Codebase and user instructions|Base directory for this skill|# Update Config Skill)') { continue }
      $t = Clean $t 600
      if ($t) { $lines.Add("- **Hosa:** $t") }
    } elseif ($o.type -eq 'assistant') {
      $t = Clean $t 300
      if ($t) { $lines.Add("  - Claude: $t") }
    }
  }
}
if ($lines.Count -eq 0) { exit 0 }
if (-not $first) { $first = Get-Date }
$id = ($payload.session_id -replace '[^A-Za-z0-9]', '')
if ($id.Length -gt 8) { $id = $id.Substring(0, 8) }
$date = $first.ToLocalTime().ToString('yyyy-MM-dd')
$out = Join-Path $outDir "$date $id.md"

$sb = New-Object System.Text.StringBuilder
[void]$sb.AppendLine('---')
[void]$sb.AppendLine('type: session-log')
[void]$sb.AppendLine("date: $date")
[void]$sb.AppendLine('summarized: false')
[void]$sb.AppendLine('---')
[void]$sb.AppendLine("# Session log $date ($id)")
[void]$sb.AppendLine('*Saved automatically. The next Claude session reads this, adds anything important to the vault, then sets summarized: true.*')
[void]$sb.AppendLine('')
foreach ($l in $lines) { [void]$sb.AppendLine($l) }
[IO.File]::WriteAllText($out, $sb.ToString(), $utf8)
exit 0
