@echo off
setlocal
if exist "%~dp0tools\node-win-x64\node.exe" set "PATH=%~dp0tools\node-win-x64;%PATH%"
cd /d "%~dp0"
node live.cjs --open
if errorlevel 1 pause
