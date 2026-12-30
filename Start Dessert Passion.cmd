@echo off
cd /d "%~dp0"
curl.exe -fs http://127.0.0.1:3000/api >nul
if errorlevel 1 (
 start "Dessert Passion" /min node server.js
 timeout /t 2 /nobreak >nul
)
start "" http://127.0.0.1:3000/
