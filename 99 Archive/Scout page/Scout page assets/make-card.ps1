# Makes a faceless end card for a scout post.
# Usage: powershell -File make-card.ps1 -Handle jmacc2six -Line "28k followers. not for long." -Cta "go follow before he blows"
param(
  [Parameter(Mandatory=$true)][string]$Handle,
  [Parameter(Mandatory=$true)][string]$Line,
  [string]$Cta = "go follow before they blow",
  # Optional: adds "-<Suffix>" to the file name so a second card for the same artist doesn't overwrite the first.
  [string]$Suffix = ""
)
Add-Type -AssemblyName System.Drawing
$dir = $PSScriptRoot
$bmp = New-Object System.Drawing.Bitmap 1080,1920
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode='AntiAlias'; $g.TextRenderingHint='AntiAliasGridFit'
$g.Clear([System.Drawing.Color]::FromArgb(12,12,12))
$sf = New-Object System.Drawing.StringFormat; $sf.Alignment='Center'; $sf.LineAlignment='Center'
$white = [System.Drawing.Brushes]::White
$grey  = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(150,150,150))
$green = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(57,255,136))
function F($s,$b){ New-Object System.Drawing.Font('Arial',$s,$(if($b){[System.Drawing.FontStyle]::Bold}else{[System.Drawing.FontStyle]::Regular}),[System.Drawing.GraphicsUnit]::Pixel) }
$h = '@' + $Handle.TrimStart('@')
$size = if ($h.Length -gt 14) { 80 } else { 110 }
$g.DrawString('HOSA HEARD IT',(F 48 $true),$grey,(New-Object System.Drawing.RectangleF 0,330,1080,80),$sf)
$g.DrawString($h,(F $size $true),$white,(New-Object System.Drawing.RectangleF 0,680,1080,160),$sf)
$g.DrawString($Line,(F 60 $false),$white,(New-Object System.Drawing.RectangleF 40,860,1000,140),$sf)
$g.FillEllipse($green,505,1060,70,70)
$g.DrawString($Cta,(F 64 $true),$green,(New-Object System.Drawing.RectangleF 40,1200,1000,140),$sf)
$g.DrawString('new find every day',(F 44 $false),$grey,(New-Object System.Drawing.RectangleF 0,1500,1080,80),$sf)
$name = "card-" + $Handle.TrimStart('@') + $(if ($Suffix) { "-" + $Suffix } else { "" }) + ".png"
$out = Join-Path $dir $name
$bmp.Save($out,[System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
$out
