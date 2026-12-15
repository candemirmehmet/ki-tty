@echo off
rem KI-tty voice recording: voice.cmd start | status | stop | stop-now | log  (see voice.ps1)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0voice.ps1" %*
