@echo off
setlocal
cd /d "%~dp0"
if exist "tools\node-win-x64\node.exe" set "PATH=%~dp0tools\node-win-x64;%PATH%"
node build.cjs smolensk
if errorlevel 1 (
  pause
  exit /b 1
)
