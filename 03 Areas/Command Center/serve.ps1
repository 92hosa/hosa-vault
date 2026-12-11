# Hosa Command Center server. Serves the page, scans the vault, talks to the TV.
# Start with start.bat (double-click). Stop by closing the window.
param([int]$Port = 8777)

$Here  = $PSScriptRoot
$Vault = (Resolve-Path (Join-Path $Here '..\..')).Path
$CfgFile = Join-Path $Here 'tv.json'

# ---------- Config (tv.json) ----------
$Cfg = [pscustomobject]@{ bed_ip = '192.168.1.1'; spotify_client_id = '' }
if (Test-Path $CfgFile) {
  $saved = Get-Content $CfgFile -Raw | ConvertFrom-Json
  foreach ($p in $saved.PSObject.Properties) { $Cfg | Add-Member -NotePropertyName $p.Name -NotePropertyValue $p.Value -Force }
}
function Save-Cfg { $Cfg | ConvertTo-Json | Set-Content $CfgFile -Encoding UTF8 }

# The TV uses a self-signed certificate on port 8002: trust it.
Add-Type @"
using System.Net;
public static class HosaTls {
  public static void Enable() {
    ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
    ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12 | SecurityProtocolType.Tls11 | SecurityProtocolType.Tls;
  }
}
"@
[HosaTls]::Enable()

# ---------- Vault scan ----------
function Get-Front([string]$text) {
  $h = @{}
  if ($text -match '(?s)^---\r?\n(.*?)\r?\n---') {
    $fm = $Matches[1]
    foreach ($line in ($fm -split '\r?\n')) {
      if ($line -match '^([\w-]+):\s*(.*)$') { $h[$Matches[1]] = $Matches[2].Trim().Trim('"').Trim("'") }
    }
  }
  return $h
}
function Get-Body([string]$text) { return ($text -replace '(?s)^---\r?\n.*?\r?\n---\r?\n?', '') }
function Num($v) { $n = 0.0; if ([double]::TryParse("$v", [ref]$n)) { return $n } else { return 0 } }

function Get-FolderColors {
  $map = @{}
  $g = Join-Path $Vault '.obsidian\graph.json'
  if (Test-Path $g) {
    $j = Get-Content $g -Raw | ConvertFrom-Json
    foreach ($cg in $j.colorGroups) {
      if ($cg.query -match 'path:"?([^"]+)"?') { $map[$Matches[1]] = '#{0:x6}' -f [int]$cg.color.rgb }
    }
  }
  return $map
}

function Build-Data {
  $skip = '\\(\.obsidian|\.claude|\.git|\.trash|node_modules)\\'
  $files = @(Get-ChildItem -LiteralPath $Vault -Recurse -Filter *.md -File | Where-Object { $_.FullName -notmatch $skip })
  $nodes = New-Object System.Collections.ArrayList
  $byPath = @{}; $byName = @{}; $texts = @{}
  $projects = New-Object System.Collections.ArrayList
  $ideas = New-Object System.Collections.ArrayList
  $records = New-Object System.Collections.ArrayList

  foreach ($f in $files) {
    $rel = $f.FullName.Substring($Vault.Length).TrimStart('\').Replace('\', '/')
    $noExt = $rel -replace '\.md$', ''
    $top = if ($rel.Contains('/')) { $rel.Split('/')[0] } else { '(root)' }
    $text = [IO.File]::ReadAllText($f.FullName, [Text.Encoding]::UTF8)
    $fm = Get-Front $text
    $i = $nodes.Count
    [void]$nodes.Add([ordered]@{ id = $noExt; name = $f.BaseName; folder = $top; type = "$($fm['type'])" })
    $byPath[$noExt.ToLower()] = $i
    if (-not $byName.ContainsKey($f.BaseName.ToLower())) { $byName[$f.BaseName.ToLower()] = $i }
    $texts[$i] = $text

    $real = $rel -notmatch '^(Templates|99 Archive)/' -and $f.BaseName -notmatch '^Example'
    if (-not $real) { $fm['type'] = '' }
    if ($fm['type'] -eq 'project' -and $fm['status'] -ne 'done') {
      [void]$projects.Add([ordered]@{ name = $f.BaseName; path = $noExt; priority = (Num $fm['priority']); status = "$($fm['status'])"; next_step = "$($fm['next_step'])"; area = "$($fm['area'])"; due = "$($fm['due'])" })
    }
    if ($fm['type'] -eq 'idea' -and $fm['status'] -ne 'done') {
      $im = Num $fm['impact']; $ur = Num $fm['urgency']; $en = Num $fm['energy']; $ef = Num $fm['effort']
      $score = if ($ef -gt 0) { [math]::Round($im * $ur * $en / $ef, 1) } else { 0 }
      [void]$ideas.Add([ordered]@{ name = $f.BaseName; path = $noExt; score = $score; impact = $im; urgency = $ur; energy = $en; effort = $ef; status = "$($fm['status'])" })
    }
    if ($rel -match '^09 Records/[^/]+\.md$') {
      $body = (Get-Body $text) -split '\r?\n' | Where-Object { $_.Trim() -and $_ -notmatch '^\s*#' }
      $snip = (($body | Select-Object -First 4) -join ' ') -replace '\[\[([^\]|]+\|)?([^\]]+)\]\]', '$2' -replace '[*_`]', ''
      if ($snip.Length -gt 260) { $snip = $snip.Substring(0, 257) + '...' }
      [void]$records.Add([ordered]@{ name = $f.BaseName; path = $noExt; snippet = $snip })
    }
  }

  $links = New-Object System.Collections.ArrayList
  $seen = @{}
  foreach ($i in $texts.Keys) {
    foreach ($m in [regex]::Matches($texts[$i], '\[\[([^\]\|#\^]+)')) {
      $t = $m.Groups[1].Value.Trim() -replace '\.md$', ''
      $k = $t.ToLower(); $j = $null
      if ($byPath.ContainsKey($k)) { $j = $byPath[$k] }
      else { $leaf = $k.Split('/')[-1]; if ($byName.ContainsKey($leaf)) { $j = $byName[$leaf] } }
      if ($null -ne $j -and $j -ne $i) {
        $a = [math]::Min($i, $j); $b = [math]::Max($i, $j)
        if (-not $seen.ContainsKey("$a-$b")) { $seen["$a-$b"] = 1; [void]$links.Add(@($a, $b)) }
      }
    }
  }

  $latest = $records | Sort-Object { $_.name } -Descending | Select-Object -First 1
  return [ordered]@{
    generated = (Get-Date).ToString('s')
    vault     = Split-Path $Vault -Leaf
    colors    = (Get-FolderColors)
    nodes     = @($nodes)
    links     = @($links)
    projects  = @($projects | Sort-Object { if ($_.priority -gt 0) { $_.priority } else { 99 } })
    ideas     = @($ideas | Sort-Object { $_.score } -Descending)
    record    = $latest
  }
}

# ---------- Bed room TV (Samsung UE46F5500, 2013): old remote protocol on port 55000 ----------
if (-not $Cfg.PSObject.Properties['bed_ip']) { $Cfg | Add-Member bed_ip '192.168.1.1' }
function Ser-Raw([byte[]]$b) { return , ([byte[]](@([byte]($b.Length -band 0xFF), [byte]0) + $b)) }
function Ser-B64([string]$t) { return , (Ser-Raw ([Text.Encoding]::ASCII.GetBytes([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($t))))) }
function Read-N($s, [int]$n) {
  $buf = New-Object byte[] $n; $o = 0
  while ($o -lt $n) { $r = $s.Read($buf, $o, $n - $o); if ($r -le 0) { throw 'TV closed the connection' }; $o += $r }
  return , $buf
}
function Read-Legacy($s) {
  $h = Read-N $s 3; $nl = $h[1] + 256 * $h[2]; if ($nl) { [void](Read-N $s $nl) }
  $l = Read-N $s 2; $rl = $l[0] + 256 * $l[1]
  if ($rl) { return , (Read-N $s $rl) } else { return , ([byte[]]@()) }
}
function Send-LegacyKey([string]$key) {
  $tc = New-Object Net.Sockets.TcpClient
  $ar = $tc.BeginConnect($Cfg.bed_ip, 55000, $null, $null)
  if (-not $ar.AsyncWaitHandle.WaitOne(3000)) { $tc.Close(); throw 'Bed room TV is off or not on Wi-Fi' }
  $tc.EndConnect($ar)
  try {
    $tc.ReceiveTimeout = 30000
    $s = $tc.GetStream()
    $myIp = Get-LanIp
    $payload = [byte[]](@([byte]0x64, [byte]0) + (Ser-B64 $myIp) + (Ser-B64 'hosa-command-center') + (Ser-B64 'Hosa Command Center'))
    $pkt = [byte[]](@([byte]0, [byte]0, [byte]0) + (Ser-Raw $payload))
    $s.Write($pkt, 0, $pkt.Length)
    $ok = $false
    for ($i = 0; $i -lt 5 -and -not $ok; $i++) {
      $r = Read-Legacy $s
      if ($r.Length -ge 3 -and $r[0] -eq 0x64 -and $r[2] -eq 1) { $ok = $true }
      elseif ($r.Length -ge 3 -and $r[0] -eq 0x64 -and $r[2] -eq 0) { throw 'TV said no. Allow "Hosa Command Center" in the TV menu (Network > AllShare Settings).' }
      elseif ($r.Length -ge 1 -and $r[0] -eq 0x65) { throw 'No answer on the TV: press Allow when it asks, then try again.' }
      # 0x0a = TV is showing the Allow popup: keep waiting
    }
    if (-not $ok) { throw 'Press Allow on the TV, then try again.' }
    $kp = [byte[]](@([byte]0, [byte]0, [byte]0) + (Ser-B64 $key))
    $pkt = [byte[]](@([byte]0, [byte]0, [byte]0) + (Ser-Raw $kp))
    $s.Write($pkt, 0, $pkt.Length)
    try { $tc.ReceiveTimeout = 1500; [void](Read-Legacy $s) } catch {}
  } finally { $tc.Close() }
}
function Test-BedTv {
  $tc = New-Object Net.Sockets.TcpClient
  try {
    $ar = $tc.BeginConnect($Cfg.bed_ip, 7676, $null, $null)
    if (-not $ar.AsyncWaitHandle.WaitOne(2500)) { return $false }
    $tc.EndConnect($ar); return $true
  } catch { return $false } finally { $tc.Close() }
}

# ---------- HTTP (plain TCP so the phone can reach it over Wi-Fi) ----------
function Get-LanIp {
  $ip = [Net.Dns]::GetHostAddresses([Net.Dns]::GetHostName()) | Where-Object { $_.AddressFamily -eq 'InterNetwork' -and "$_" -match '^(192\.168|10\.|172\.)' } | Select-Object -First 1
  return "$ip"
}
function Json-Bytes($obj) { return [Text.Encoding]::UTF8.GetBytes(($obj | ConvertTo-Json -Depth 8 -Compress)) }
$JT = 'application/json; charset=utf-8'
$HT = 'text/html; charset=utf-8'

# Returns @(code, contentType, bytes)
function Invoke-Route([string]$method, [string]$path, [bool]$local) {
  # Vault pages and data only for this PC. Phone gets the remote + TV routes.
  if (-not $local -and $path -notmatch '^(remote|remote\.webmanifest|tv/.*)$') { return @(302, 'remote', [byte[]]@()) }
  switch -regex ($path) {
    '^(index\.html)?$'   { return @(200, $HT, [IO.File]::ReadAllBytes((Join-Path $Here 'index.html'))) }
    '^remote$'           { return @(200, $HT, [IO.File]::ReadAllBytes((Join-Path $Here 'remote.html'))) }
    '^remote\.webmanifest$' { return @(200, 'application/manifest+json', (Json-Bytes @{ name = 'Hosa TV'; short_name = 'Hosa TV'; start_url = '/remote'; display = 'standalone'; background_color = '#0a0418'; theme_color = '#0a0418' })) }
    '^data\.json$'       { return @(200, $JT, (Json-Bytes (Build-Data))) }
    '^config$'           { return @(200, $JT, (Json-Bytes @{ spotify_client_id = $Cfg.spotify_client_id; phone = "http://$(Get-LanIp):$Port/remote" })) }
    '^wallpaper\.jpg$'   { return @(200, 'image/jpeg', [IO.File]::ReadAllBytes((Join-Path $Vault '07 Reference\Images\Hosa Galaxy wallpaper.jpg'))) }
    '^wallpapers$' {
      $wd = Join-Path $Here 'Wallpapers'
      $list = @(Get-ChildItem -LiteralPath $wd -File -ErrorAction SilentlyContinue | Where-Object { $_.Extension -match '^\.(jpe?g|png|webp|gif)$' } | ForEach-Object { 'wp/' + [Uri]::EscapeDataString($_.Name) })
      return @(200, $JT, (Json-Bytes @{ files = $list }))
    }
    '^openpics$' {
      if ($method -eq 'POST') { Start-Process explorer.exe (Join-Path $Here 'Wallpapers') }
      return @(200, $JT, (Json-Bytes @{ ok = $true }))
    }
    '^wp/(.+)$' {
      $f = Join-Path (Join-Path $Here 'Wallpapers') ([IO.Path]::GetFileName($Matches[1]))
      if (Test-Path -LiteralPath $f) {
        $ext = [IO.Path]::GetExtension($f).ToLower().TrimStart('.'); if ($ext -eq 'jpg') { $ext = 'jpeg' }
        return @(200, "image/$ext", [IO.File]::ReadAllBytes($f))
      }
    }
    '^tv/info$' {
      $on = Test-BedTv
      return @(200, $JT, (Json-Bytes @{ ok = $on; name = 'Bed room'; power = $(if ($on) { 'on' } else { 'off' }); paired = $true; msg = $(if ($on) { 'Bed room TV is on' } else { 'Bed room TV is off' }) }))
    }
    '^tv/key/(KEY_[A-Z0-9_]+)$' { $k = $Matches[1]; Send-LegacyKey $k; return @(200, $JT, (Json-Bytes @{ ok = $true; msg = $k })) }
  }
  return @(404, 'text/plain', [Text.Encoding]::ASCII.GetBytes('not found'))
}

function Write-Resp($stream, [int]$code, [string]$type, [byte[]]$body) {
  $reason = @{ 200 = 'OK'; 302 = 'Found'; 404 = 'Not Found'; 500 = 'Error' }[$code]
  $extra = if ($code -eq 302) { "Location: /$type`r`n" } else { "Content-Type: $type`r`n" }
  $hdr = "HTTP/1.1 $code $reason`r`n$extra" + "Content-Length: $($body.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
  $h = [Text.Encoding]::ASCII.GetBytes($hdr)
  $stream.Write($h, 0, $h.Length)
  if ($body.Length) { $stream.Write($body, 0, $body.Length) }
}

$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Any, $Port)
$listener.Start()
$lan = Get-LanIp
Write-Host ""
Write-Host "  HOSA COMMAND CENTER is running" -ForegroundColor Magenta
Write-Host "  On this PC:  http://127.0.0.1:$Port/" -ForegroundColor White
Write-Host "  Phone remote: http://${lan}:$Port/remote  (same Wi-Fi)" -ForegroundColor Cyan
Write-Host "  Close this window to stop it." -ForegroundColor DarkGray

while ($true) {
  $client = $listener.AcceptTcpClient()
  try {
    $client.ReceiveTimeout = 3000; $client.SendTimeout = 5000
    $stream = $client.GetStream()
    $reader = New-Object IO.StreamReader($stream, [Text.Encoding]::ASCII, $false, 8192, $true)
    $first = $reader.ReadLine()
    if ($first) {
      while ($true) { $line = $reader.ReadLine(); if ($null -eq $line -or $line -eq '') { break } }
      $parts = $first.Split(' ')
      $path = [Uri]::UnescapeDataString(($parts[1] -split '\?')[0].TrimStart('/'))
      $local = [Net.IPAddress]::IsLoopback($client.Client.RemoteEndPoint.Address)
      Write-Host ("{0:HH:mm:ss} {1} /{2}" -f (Get-Date), $parts[0], $path) -ForegroundColor DarkGray
      try { $res = Invoke-Route $parts[0] $path $local }
      catch { $res = @(500, $JT, (Json-Bytes @{ ok = $false; msg = "$($_.Exception.Message)" })) }
      Write-Resp $stream $res[0] $res[1] ([byte[]]$res[2])
    }
  } catch {} finally { $client.Close() }
}
