# Records every line that has no current recording, in batches, committing and pushing as it goes.
# Usually started in the background by voice.cmd start; it can also run in a window:
#   powershell -ExecutionPolicy Bypass -File scripts\voice\windows\run.ps1
#   -Batch 50        files per batch (each batch starts with fresh memory)
#   -PushEvery 10    push after this many batches (every batch is committed; the end always pushes)
#   -Lang de         only one language (de or tr)
#   -Max 300         stop after this many files
#   -NoPull          do not fetch the newest lines first
#   -NoPush          commit, leave the push to you
#   -NoCommit        record only
param([int]$Batch = 50, [int]$PushEvery = 10, [string]$Lang = "", [int]$Max = 0, [switch]$NoPull, [switch]$NoPush, [switch]$NoCommit)
$ErrorActionPreference = "Stop"
$Root = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..")).Path
$Py = Join-Path $Root "scripts\voice\.venv\Scripts\python.exe"
$Gen = Join-Path $Root "scripts\voice\generate-voices-local.py"
$Cache = Join-Path $Root "scripts\voice\.local-cache"
$Log = Join-Path $Cache "run-windows.log"
$Stop = Join-Path $Cache "stop"
New-Item -ItemType Directory -Force -Path $Cache | Out-Null
if (-not (Test-Path $Py)) { throw "Run scripts\voice\windows\setup.ps1 first." }
Set-Location $Root
$env:PYTHONIOENCODING = "utf-8"
# Read Python's output as UTF-8, or Turkish letters land garbled in the log.
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
function Say([string]$text) { $line = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') $text"; Add-Content -Path $Log -Value $line -Encoding utf8; Write-Host $line }

# Keep the PC awake while recording; Windows clears this when the run ends.
Add-Type -Namespace KiTty -Name Power -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'
[KiTty.Power]::SetThreadExecutionState([uint32]"0x80000001") | Out-Null

if (-not $NoPull) {
  # --no-rebase: a global pull.rebase would refuse to run while unrecorded files lie uncommitted after a stop.
  git pull --ff-only --no-rebase
  if ($LASTEXITCODE -ne 0) { Say "git pull failed. Bring this folder up to date by hand, then start again."; exit 1 }
}

$langArgs = @()
if ($Lang) { $langArgs = @("--lang", $Lang) }
function Left { [int]((& $Py $Gen --dry-run @langArgs | Select-Object -First 1) -split " ")[0] }

# Commits whatever this PC has recorded and not yet committed, so a run that was killed loses nothing.
# Only between batches, when no file is being written. -Push also sends it to GitHub.
function Save([string]$why, [switch]$Push) {
  if ($NoCommit) { return }
  git add public/audio/kitty
  git add -f scripts/voice/.local-cache/made.json
  git diff --cached --quiet
  if ($LASTEXITCODE -ne 0) {
    git commit -q -m "Voice recordings: $(Left) left ($why)"
    if ($LASTEXITCODE -ne 0) { Say "git commit failed; the recordings are on disk."; return }
  }
  if ($NoPush -or -not $Push) { return }
  git status -sb | Select-Object -First 1 | Out-String | Set-Variable head
  if ($head -notmatch "ahead") { return }
  git pull -q --rebase --autostash
  if ($LASTEXITCODE -ne 0) { Say "git pull --rebase failed; the recordings are committed here. Bring 'git status' to a session."; return }
  git push -q
  if ($LASTEXITCODE -eq 0) { Say "Committed and pushed." } else { Say "git push failed; committed here, push later with: git push" }
}

Remove-Item $Stop -ErrorAction SilentlyContinue
# What a killed or crashed run left on disk is committed before anything new is made.
Save "left by the last run" -Push
$start = Left
Say "[run] started: $start files to record, batches of $Batch."
$crashes = 0; $done = 0; $batches = 0
while ($true) {
  $left = Left
  if ($left -eq 0) { Say "[run] nothing left to record."; break }
  if (Test-Path $Stop) { Say "[run] stopped on request."; break }
  if ($Max -gt 0 -and $done -ge $Max) { Say "[run] stopped after $done files (-Max)."; break }
  $take = $Batch
  if ($Max -gt 0) { $take = [Math]::Min($Batch, $Max - $done) }
  Say "[batch] $left left"
  # torch writes warnings to the error stream; with "Stop" PowerShell would end the run on the first one.
  $ErrorActionPreference = "Continue"
  & $Py -W ignore $Gen --limit $take @langArgs 2>&1 | ForEach-Object {
    $line = "$_"
    if ($line -match '^\[|^  take|^Done|failed|^Stopped|Traceback|Error') { Say $line }
  }
  $ErrorActionPreference = "Stop"
  $now = Left
  if ($now -ge $left) {
    # A batch that made nothing: a crash, or a line that fails every time. Once such a line has failed it
    # comes first in later batches; once only such lines are left, the run stops here. The log shows it.
    $crashes++
    if ($crashes -ge 2) { Say "[run] two batches in a row made no files. Stopping; see the log."; break }
  } else { $crashes = 0; $done += $left - $now; $batches++ }
  if ($batches -gt 0 -and $batches % $PushEvery -eq 0) { Save "batch $batches" -Push } else { Save "batch $batches" }
}
Save "end of run" -Push
Remove-Item $Stop -ErrorAction SilentlyContinue
Say "[run] ended: $done files recorded this run, $(Left) left."
