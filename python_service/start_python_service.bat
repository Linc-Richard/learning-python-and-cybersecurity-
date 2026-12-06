@echo off
title PythonNexus Execution Service
setlocal
cd /d "%~dp0"

set "PY="

python --version >nul 2>&1
if not errorlevel 1 set "PY=python"

if not defined PY (
  py --version >nul 2>&1
  if not errorlevel 1 set "PY=py -3"
)

if not defined PY (
  echo.
  echo   [ERROR] Python 3 was not found on this computer.
  echo.
  echo   To fix this:
  echo     1. Download Python 3 from https://www.python.org/downloads/windows/
  echo     2. Run the installer and tick "Add python.exe to PATH".
  echo     3. Close this window, open a new one, and try again.
  echo.
  pause
  exit /b 1
)

echo Starting the PythonNexus execution service with: %PY% server.py
echo Keep this window open while you use PythonNexus.
echo Press Ctrl+C to stop the service.
echo.
%PY% server.py
echo.
echo The service has stopped.
pause