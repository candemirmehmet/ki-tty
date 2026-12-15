# Pulls, records every line that has no recording yet, in batches, then commits and pushes the recordings.
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File scripts\voice\windows\run.ps1
#   -Batch 100   files per batch (each batch starts with fresh memory)
#   -Lang de     only one language (de or tr)
#   -Max 300     stop after this many files
#   -NoPull      do not fetch the newest queue first
#   -NoPush      record and commit, leave the push to you
#   -NoCommit    record only
param([int]$Batch = 100, [string]$Lang = "", [int]$Max = 0, [switch]$NoPull, [switch]$NoPush, [switch]$NoCommit)
$ErrorActionPreference = "Stop"
$Root = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..")).Path
$Py = Join-Path $Root "scripts\voice\.venv\Scripts\python.exe"
$Gen = Join-Path $Root "scripts\voice\generate-voices-local.py"
$Log = Join-Path $Root "scripts\voice\.local-cache\run-windows.log"
New-Item -ItemType Directory -Force -Path (Split-Path $Log) | Out-Null
if (-not (Test-Path $Py)) { throw "Run scripts\voice\windows\setup.ps1 first." }
Set-Location $Root
$env:PYTHONIOENCODING = "utf-8"

if (-not $NoPull) {
  git pull --ff-only
  if ($LASTEXITCODE -ne 0) { throw "git pull failed. Bring this folder up to date by hand, then run again." }
}

$langArgs = @()
if ($Lang) { $langArgs = @("--lang", $Lang) }
function Left { [int]((& $Py $Gen --dry-run @langArgs | Select-Object -First 1) -split " ")[0] }

$start = Left
Write-Host "$start files to record. Log: $Log"
$crashes = 0
$done = 0
while ($true) {
  $left = Left
  if ($left -eq 0) { Write-Host "Nothing left to record."; break }
  if ($Max -gt 0 -and $done -ge $Max) { Write-Host "Stopped after $done files (-Max)."; break }
  Add-Content -Path $Log -Value "[batch] $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') files left: $left" -Encoding utf8
  # torch writes warnings to the error stream; with "Stop" PowerShell would end the run on the first one.
  $ErrorActionPreference = "Continue"
  $take = $Batch
  if ($Max -gt 0) { $take = [Math]::Min($Batch, $Max - $done) }
  & $Py $Gen --limit $take @langArgs 2>&1 | ForEach-Object {
    $line = "$_"
    Add-Content -Path $Log -Value $line -Encoding utf8
    if ($line -match '^\[|^Done|failed|Loading') { Write-Host $line }
  }
  $ErrorActionPreference = "Stop"
  $now = Left
  if ($now -ge $left) {
    # A batch that made nothing: a crash, or lines that fail every time.
    $crashes++
    if ($crashes -ge 2) { Write-Host "Two batches in a row made no files. Stopping; see the log."; break }
  } else { $crashes = 0; $done += $left - $now }
}

if ($NoCommit -or $done -eq 0) { Write-Host "$done files recorded, nothing committed."; exit 0 }
# Only what this PC alone writes: the recordings and the record of what each was made from. The queue
# and the app's index are rebuilt on the Mac, so the two machines never change the same file.
git add public/audio/kitty
git add -f scripts/voice/.local-cache/made.json
git commit -m "Voice recordings: $done files recorded on Windows, $(Left) left"
if ($LASTEXITCODE -ne 0) { throw "git commit failed." }
if ($NoPush) { Write-Host "Committed. Push with: git push"; exit 0 }
git pull --rebase
if ($LASTEXITCODE -ne 0) { throw "git pull --rebase failed. The recordings are committed here and nothing is lost; run 'git status' and bring the output to a session." }
git push
Write-Host "$done files recorded, committed and pushed."
