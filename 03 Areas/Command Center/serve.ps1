# Hosa Command Center server. Serves the page, scans the vault, talks to the TV.
# Start with start.bat (double-click). Stop by closing the window.
param([int]$Port = 8777)

$Here  = $PSScriptRoot
$Vault = (Resolve-Path (Join-Path $Here '..\..')).Path
$CfgFile = Join-Path $Here 'tv.json'

# ---------- TV config ----------
$Cfg = [pscustomobject]@{ ip = '192.168.1.2'; token = ''; mac = ''; name = ''; spotify_client_id = '' }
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

# ---------- TV ----------
function Get-TvInfo {
  $r = Invoke-RestMethod -Uri "http://$($Cfg.ip):8001/api/v2/" -TimeoutSec 3
  if ($r.device.wifiMac -and $r.device.wifiMac -ne $Cfg.mac) { $Cfg.mac = $r.device.wifiMac; $Cfg.name = $r.device.name; Save-Cfg }
  return $r
}

function Find-Tv {
  $subnet = $Cfg.ip -replace '\.\d+$', ''
  $probes = @()
  foreach ($n in 1..254) {
    $tc = New-Object Net.Sockets.TcpClient
    $probes += , @("$subnet.$n", $tc, $tc.ConnectAsync("$subnet.$n", 8001))
  }
  Start-Sleep -Milliseconds 1500
  $open = @($probes | Where-Object { $_[2].Status -eq 'RanToCompletion' } | ForEach-Object { $_[0] })
  foreach ($p in $probes) { try { $p[1].Close() } catch {} }
  foreach ($ip in $open) {
    try {
      $r = Invoke-RestMethod -Uri "http://${ip}:8001/api/v2/" -TimeoutSec 2
      if ($r.device) { $Cfg.ip = $ip; Save-Cfg; return $ip }
    } catch {}
  }
  return $null
}

# Opens the secure remote channel, sends messages, closes. First time the TV asks "Allow?".
function Invoke-TvWs([string[]]$payloads) {
  $name = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('Hosa Command Center'))
  $url = "wss://$($Cfg.ip):8002/api/v2/channels/samsung.remote.control?name=$name"
  if ($Cfg.token) { $url += "&token=$($Cfg.token)" }
  $ws = New-Object System.Net.WebSockets.ClientWebSocket
  $ct = [Threading.CancellationToken]::None
  try {
    [void]$ws.ConnectAsync([Uri]$url, $ct).Wait(5000)
    if ($ws.State -ne 'Open') { throw 'TV did not answer on port 8002 (is it on?)' }
    $buf = New-Object byte[] 32768
    $deadline = (Get-Date).AddSeconds(30)
    $ok = $false
    while (-not $ok -and (Get-Date) -lt $deadline) {
      $t = $ws.ReceiveAsync([ArraySegment[byte]]::new($buf), $ct)
      if (-not $t.Wait(30000)) { break }
      $msg = [Text.Encoding]::UTF8.GetString($buf, 0, $t.Result.Count)
      try { $j = $msg | ConvertFrom-Json } catch { continue }
      if ($j.event -eq 'ms.channel.connect') {
        $ok = $true
        if ($j.data.token -and "$($j.data.token)" -ne $Cfg.token) { $Cfg.token = "$($j.data.token)"; Save-Cfg }
      } elseif ($j.event -eq 'ms.channel.unauthorized') { throw 'TV said no. Press Allow on the TV and try again.' }
    }
    if (-not $ok) { throw 'No answer from TV. Check the TV screen for an Allow prompt.' }
    foreach ($p in $payloads) {
      $b = [Text.Encoding]::UTF8.GetBytes($p)
      [void]$ws.SendAsync([ArraySegment[byte]]::new($b), 'Text', $true, $ct).Wait(3000)
      Start-Sleep -Milliseconds 120
    }
    Start-Sleep -Milliseconds 200
    try { [void]$ws.CloseAsync('NormalClosure', 'bye', $ct).Wait(1500) } catch {}
  } finally { $ws.Dispose() }
}

function Send-TvKey([string]$key) {
  $p = @{ method = 'ms.remote.control'; params = @{ Cmd = 'Click'; DataOfCmd = $key; Option = 'false'; TypeOfRemote = 'SendRemoteKey' } } | ConvertTo-Json -Compress -Depth 4
  Invoke-TvWs @($p)
}

function Start-TvApp([string]$id) {
  try {
    Invoke-WebRequest -Method Post -Uri "http://$($Cfg.ip):8001/api/v2/applications/$id" -UseBasicParsing -TimeoutSec 5 | Out-Null
    return 'rest'
  } catch {
    $p = @{ method = 'ms.channel.emit'; params = @{ event = 'ed.apps.launch'; to = 'host'; data = @{ appId = $id; action_type = 'DEEP_LINK' } } } | ConvertTo-Json -Compress -Depth 5
    Invoke-TvWs @($p)
    return 'ws'
  }
}

function Send-Wake {
  if (-not $Cfg.mac) { throw 'TV MAC not known yet. Turn the TV on once while this page is open.' }
  $mac = $Cfg.mac -split '[:-]' | ForEach-Object { [Convert]::ToByte($_, 16) }
  $pkt = [byte[]]((, 0xFF * 6) + ($mac * 16))
  $u = New-Object Net.Sockets.UdpClient
  $u.EnableBroadcast = $true
  [void]$u.Send($pkt, $pkt.Length, '255.255.255.255', 9)
  $u.Close()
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
    '^tv/info$' {
      $r = Get-TvInfo
      return @(200, $JT, (Json-Bytes @{ ok = $true; ip = $Cfg.ip; name = $r.device.name; model = $r.device.modelName; power = $r.device.PowerState; paired = [bool]$Cfg.token; phone = "http://$(Get-LanIp):$Port/remote" }))
    }
    '^tv/scan$' {
      $ip = Find-Tv
      if ($ip) { return @(200, $JT, (Json-Bytes @{ ok = $true; ip = $ip; msg = "Found TV at $ip" })) }
      return @(200, $JT, (Json-Bytes @{ ok = $false; msg = 'No TV found. Is it on and on the same Wi-Fi?' }))
    }
    '^tv/pair$'                  { Invoke-TvWs @(); return @(200, $JT, (Json-Bytes @{ ok = $true; msg = 'Paired' })) }
    '^tv/key/(KEY_[A-Z0-9_]+)$'  { $k = $Matches[1]; Send-TvKey $k; return @(200, $JT, (Json-Bytes @{ ok = $true; msg = $k })) }
    '^tv/launch/([\w.]+)$'       { $how = Start-TvApp $Matches[1]; return @(200, $JT, (Json-Bytes @{ ok = $true; msg = "Launched ($how)" })) }
    '^tv/wake$'                  { Send-Wake; return @(200, $JT, (Json-Bytes @{ ok = $true; msg = 'Wake signal sent' })) }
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
