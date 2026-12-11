# Saves your Hugging Face token to C:\Users\dylan\.cache\huggingface\token (input is hidden).
$s = Read-Host "Paste your Hugging Face token (starts with hf_) and press Enter" -AsSecureString
$t = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)).Trim()
if (-not $t.StartsWith('hf_')) { Write-Host "That doesn't start with hf_. Copy the token again and rerun." -ForegroundColor Red; return }
$d = Join-Path $HOME '.cache\huggingface'; New-Item -ItemType Directory -Force $d | Out-Null
[IO.File]::WriteAllText((Join-Path $d 'token'), $t)
Write-Host "Saved. Tell Claude 'saved'." -ForegroundColor Green
