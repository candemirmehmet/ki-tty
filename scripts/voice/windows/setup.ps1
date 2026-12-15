# One-time setup of the KI-tty voice generator on Windows with an NVIDIA card.
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File scripts\voice\windows\setup.ps1
$ErrorActionPreference = "Stop"
$Root = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..")).Path
$Venv = Join-Path $Root "scripts\voice\.venv"
$Py = Join-Path $Venv "Scripts\python.exe"

if (-not (Get-Command py -ErrorAction SilentlyContinue)) { throw "The Python launcher 'py' is missing. Install Python 3.11 from python.org first." }
if (-not (Test-Path $Py)) {
  # 3.11 is the version the Mac runs. 3.12 installs the same pinned packages; 3.14 would pull a newer
  # torch and numpy, and the voice could drift from the files already recorded.
  py -3.11 -m venv $Venv
  if ($LASTEXITCODE -ne 0) { throw "Python 3.11 is missing. Install it from python.org, then run this again." }
}

& $Py -m pip install --upgrade pip
# The CUDA build of torch must come first: plain 'pip install torch' on Windows gives the CPU build,
# and the later installs then keep whatever torch is already there.
& $Py -m pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cu124
if ($LASTEXITCODE -ne 0) { throw "Installing torch failed." }
& $Py -m pip install -r (Join-Path $PSScriptRoot "requirements-windows.txt")
if ($LASTEXITCODE -ne 0) { throw "Installing the voice packages failed." }

& $Py -c "import torch; ok = torch.cuda.is_available(); print('torch', torch.__version__, '| CUDA:', ok, '|', torch.cuda.get_device_name(0) if ok else 'no NVIDIA card seen'); raise SystemExit(0 if ok else 1)"
if ($LASTEXITCODE -ne 0) { throw "torch cannot see the graphics card. Update the NVIDIA driver, then run this again." }

foreach ($lang in "de", "tr") {
  if (-not (Test-Path (Join-Path $Root "scripts\voice\reference-$lang.wav"))) { throw "scripts\voice\reference-$lang.wav is missing. Run 'git pull': without it the voice differs from the files already recorded." }
}
Write-Host "Setup done. Next: powershell -ExecutionPolicy Bypass -File scripts\voice\windows\run.ps1"
