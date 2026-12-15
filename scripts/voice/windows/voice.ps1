# Start, stop and watch the background voice recording on this PC. Use it through voice.cmd:
#   scripts\voice\windows\voice.cmd start     records every line left, batches of 50, in the background
#   scripts\voice\windows\voice.cmd status    how far it is, how fast, about how long is left
#   scripts\voice\windows\voice.cmd stop      finishes the current file, commits, pushes, ends
#   scripts\voice\windows\voice.cmd stop-now  ends at once (what was made stays; the next start commits it)
#   scripts\voice\windows\voice.cmd log       the last 30 lines of the log
# Starting again after a stop goes on where it stopped: a file is made once, and only files left are made.
param([Parameter(Position = 0)][string]$Action = "status")
$ErrorActionPreference = "Stop"
$Root = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..")).Path
$Cache = Join-Path $Root "scripts\voice\.local-cache"
$PidFile = Join-Path $Cache "run.pid"
$Log = Join-Path $Cache "run-windows.log"
$Py = Join-Path $Root "scripts\voice\.venv\Scripts\python.exe"
$Gen = Join-Path $Root "scripts\voice\generate-voices-local.py"
New-Item -ItemType Directory -Force -Path $Cache | Out-Null

function RunPid {
  if (-not (Test-Path $PidFile)) { return $null }
  $id = [int](Get-Content $PidFile)
  $p = Get-CimInstance Win32_Process -Filter "ProcessId=$id" -ErrorAction SilentlyContinue
  if ($p -and $p.CommandLine -match 'run\.ps1') { return $id }
  return $null
}
function Count([string[]]$extra) {
  $env:PYTHONIOENCODING = "utf-8"
  [int]((& $Py $Gen --dry-run @extra | Select-Object -First 1) -split " ")[0]
}

switch ($Action) {
  "start" {
    if (RunPid) { Write-Host "Already recording (process $(RunPid)). See: voice.cmd status"; break }
    Remove-Item (Join-Path $Cache "stop") -ErrorAction SilentlyContinue
    $cmd = "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$Root\scripts\voice\windows\run.ps1`""
    # Started through Windows itself, so it keeps running when this window or any session closes.
    $r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = $cmd; CurrentDirectory = $Root }
    if ($r.ReturnValue -ne 0) { throw "Could not start the run (code $($r.ReturnValue))." }
    Set-Content -Path $PidFile -Value $r.ProcessId
    Write-Host "Recording started in the background (process $($r.ProcessId))."
    Write-Host "Watch it:  scripts\voice\windows\voice.cmd status"
    Write-Host "Stop it:   scripts\voice\windows\voice.cmd stop"
  }
  "stop" {
    if (-not (RunPid)) { Write-Host "Not recording."; break }
    New-Item -ItemType File -Force -Path (Join-Path $Cache "stop") | Out-Null
    Write-Host "Stopping: the current file is finished, then the recordings are committed and pushed."
    Write-Host "That takes up to a minute or two. 'voice.cmd status' says 'Not recording' when it is done."
  }
  "stop-now" {
    $id = RunPid
    if (-not $id) { Write-Host "Not recording."; break }
    taskkill /PID $id /T /F | Out-Null
    Write-Host "Stopped at once. Files already made stay; the next 'voice.cmd start' commits them and goes on."
  }
  "log" {
    if (Test-Path $Log) { Get-Content $Log -Tail 30 -Encoding utf8 } else { Write-Host "No log yet." }
  }
  "status" {
    $id = RunPid
    $left = Count @()
    $total = Count @("--force")
    $done = $total - $left
    $pct = if ($total) { [Math]::Floor(100 * $done / $total) } else { 100 }
    Write-Host ""
    if ($id) { Write-Host "Recording: yes (process $id)" } else { Write-Host "Recording: no" }
    Write-Host ("Made:      {0:N0} of {1:N0} ({2}%)" -f $done, $total, $pct)
    Write-Host ("Left:      {0:N0}" -f $left)
    if (Test-Path $Log) {
      $since = (Get-Date).AddMinutes(-30)
      $recent = Get-Content $Log -Encoding utf8 | Where-Object { $_ -match '^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d) \[\d+/\d+\]' -and [datetime]$Matches[1] -ge $since }
      $perHour = 2 * @($recent).Count
      if ($id -and $perHour -gt 0) {
        $hours = $left / $perHour
        Write-Host ("Speed:     about {0:N0} files an hour (last 30 minutes)" -f $perHour)
        Write-Host ("Done at:   about {0:HH:mm} ({1:N1} hours)" -f (Get-Date).AddHours($hours), $hours)
      }
      $last = Get-Content $Log -Tail 1 -Encoding utf8
      Write-Host "Last:      $last"
    }
    $flagFile = Join-Path $Cache "flagged.json"
    if (Test-Path $flagFile) {
      $n = @((Get-Content $flagFile -Raw -Encoding utf8 | ConvertFrom-Json).PSObject.Properties).Count
      Write-Host "To hear:   $n files still flagged after all tries (scripts\voice\.local-cache\flagged.json)"
    }
    Write-Host ""
  }
  default { Write-Host "Use: voice.cmd start | status | stop | stop-now | log" }
}
