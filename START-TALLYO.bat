@echo off
cd /d "%~dp0"
title Tallyo
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get it from https://nodejs.org , install it, then double-click this file again.
  pause
  exit /b
)
node -e "process.exit(Number(process.versions.node.split('.')[0])>=18?0:1)"
if errorlevel 1 (
  echo Your Node.js is too old. Install the current LTS from https://nodejs.org and run this again.
  pause
  exit /b
)
if not exist "node_modules\.bin\next.cmd" (
  echo Installing Tallyo's parts. This takes a minute or two the first time...
  call npm install
  if errorlevel 1 ( echo Install failed. Send me the red text above. & pause & exit /b )
)
echo Building Tallyo...
call npm run build
if errorlevel 1 ( echo Build failed. Send me the red text above. & pause & exit /b )
echo.
echo Tallyo is starting. Your browser will open at http://localhost:3000
echo Keep this window open while you use Tallyo. Close it to stop.
start "" http://localhost:3000
call npm start
pause
