@echo off
REM Ganzhou Kang Designer - launcher for Windows (double-click to run)
cd /d "%~dp0"

set PORT=8765
if not "%~1"=="" set PORT=%~1

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js not found. Please install from https://nodejs.org/
  pause
  exit /b 1
)

if not exist "assets\app.js" (
  echo First run: installing dependencies and building...
  call npm install --no-audit --no-fund
  if errorlevel 1 ( pause & exit /b 1 )
  call node build.mjs
  if errorlevel 1 ( pause & exit /b 1 )
)

echo.
echo   Starting Ganzhou Kang Designer...
echo   Open in browser:  http://127.0.0.1:%PORT%/index.html
echo   Press Ctrl+C to stop.
echo.
start "" "http://127.0.0.1:%PORT%/index.html"
node serve.mjs %PORT%
pause
