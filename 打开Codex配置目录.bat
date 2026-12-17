@echo off
setlocal
powershell -NoProfile -Command "New-Item -ItemType Directory -Force -Path (Join-Path $env:USERPROFILE '.codex') | Out-Null; Start-Process explorer.exe -ArgumentList (Join-Path $env:USERPROFILE '.codex')"
endlocal
