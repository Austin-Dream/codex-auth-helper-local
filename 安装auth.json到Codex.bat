@echo off
setlocal
powershell -NoProfile -STA -ExecutionPolicy Bypass -File "%~dp0tools\install-auth.ps1"
echo.
pause
endlocal
