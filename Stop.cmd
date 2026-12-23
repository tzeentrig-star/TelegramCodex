@echo off
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0Stop.ps1"
pause
