$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$FrontendDist = Join-Path $Root "frontend\dist"
$BackendDir = Join-Path $Root "backend"
$VenvPython = Join-Path $BackendDir ".venv\Scripts\python.exe"

if (-not (Test-Path $VenvPython)) {
  throw "Backend virtualenv not found: $VenvPython"
}

Write-Host "Building frontend with Docker..."
docker compose up -d frontend
docker compose exec frontend npm run build

if (-not (Test-Path (Join-Path $FrontendDist "index.html"))) {
  throw "Frontend build output not found: $FrontendDist"
}

Write-Host "Installing backend build dependencies..."
Push-Location $BackendDir
try {
  & $VenvPython -m pip install --upgrade pip
  & $VenvPython -m pip install -r requirements.txt
  & $VenvPython -m pip install pyinstaller

  Write-Host "Building backend exe..."
  & $VenvPython -m PyInstaller `
    --noconfirm `
    --onefile `
    --name can-monitor-backend `
    --add-data "..\frontend\dist;frontend_dist" `
    --collect-submodules can `
    main.py
}
finally {
  Pop-Location
}

Write-Host "Build complete: backend\dist\can-monitor-backend.exe"
