# Usage saver: before Claude runs a long test/build/install command,
# pipe its output through tail so only the last lines (where the errors
# and summary live) reach Claude. Other commands are left alone.
$raw = [Console]::In.ReadToEnd()
try { $j = $raw | ConvertFrom-Json } catch { exit 0 }
$cmd = [string]$j.tool_input.command
if (-not $cmd) { exit 0 }
if ($cmd -match '\|\s*(tail|head|grep)\b' -or $cmd -match 'run_in_background') { exit 0 }
$pattern = '(^|[;&|]\s*|\s)(npm|pnpm|yarn|bun|npx)\s+(run\s+)?(test|build|install|ci|lint)\b|(^|[;&|]\s*)(pytest|jest|vitest|cargo\s+(test|build)|go\s+(test|build)|dotnet\s+(test|build)|mvn|gradle|make)\b|\bpip\s+install\b'
if ($cmd -notmatch $pattern) { exit 0 }
$new = "set -o pipefail; { $cmd`n} 2>&1 | tail -n 80"
$input2 = @{}
foreach ($p in $j.tool_input.PSObject.Properties) { $input2[$p.Name] = $p.Value }
$input2['command'] = $new
$out = @{ hookSpecificOutput = @{ hookEventName = 'PreToolUse'; updatedInput = $input2 } }
$out | ConvertTo-Json -Depth 6 -Compress
exit 0
