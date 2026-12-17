@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\vite\bin\vite.js" (
  call npm.cmd ci
  if errorlevel 1 goto fout
)
if not exist "dist\client\index.html" (
  call npm.cmd run build
  if errorlevel 1 goto fout
)
start "" "http://127.0.0.1:4174/"
call npm.cmd run preview
exit /b 0
:fout
echo Het portfolio kon niet starten. Bekijk de fout hierboven.
pause
exit /b 1
