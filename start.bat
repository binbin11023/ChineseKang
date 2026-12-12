@echo off
REM Ganzhou Kang Designer - launcher for Windows (double-click to run)
cd /d "%~dp0"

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

node serve.mjs "%~1" --open
if errorlevel 1 ( pause & exit /b 1 )
