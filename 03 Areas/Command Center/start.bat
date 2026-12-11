@echo off
start "Hosa Command Center" powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:8777/
