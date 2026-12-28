@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Can cai Node.js tai https://nodejs.org & pause & exit /b)
start "" http://localhost:8080
node tools/serve.mjs
pause
