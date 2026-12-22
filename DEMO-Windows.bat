@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Pehle Node.js LTS install karein: https://nodejs.org & pause & exit /b)
if not exist node_modules call npm ci --omit=dev || (echo Internet check karein aur dobara chalayein. & pause & exit /b)
set HOST=0.0.0.0
node scripts/demo-data.js
pause
