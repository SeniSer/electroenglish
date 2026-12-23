@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Get the LTS version from https://nodejs.org and run this file again. & pause & exit /b 1)
if not exist node_modules (echo Installing, this takes a minute the first time... & call npm install)
start "" http://localhost:5173
call npm run dev
pause
