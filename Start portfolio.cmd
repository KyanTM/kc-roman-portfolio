@echo off
setlocal
cd /d "%~dp0"
rem Draait het portfolio al? Open het dan gewoon. Antwoordt de muur niet, dan is het een oude versie.
set "STAND=000"
for /f %%s in ('curl.exe -s -o nul -w "%%{http_code}" http://127.0.0.1:4174/api/muur') do set "STAND=%%s"
if "%STAND%"=="200" (
  start "" "http://127.0.0.1:4174/"
  exit /b 0
)
if not "%STAND%"=="000" goto oud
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
:oud
echo Er staat nog een venster open met een oude versie van het portfolio.
echo Sluit dat venster en dubbelklik daarna opnieuw op Start portfolio.
pause
exit /b 1
:fout
echo Het portfolio kon niet starten. Bekijk de fout hierboven.
pause
exit /b 1
