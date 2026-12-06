@echo off
rem PythonNexus installer wrapper (run from the release\scripts folder).
rem Usage: install.bat [--target DIR] [--source DIR] [--no-shortcuts]
setlocal
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo Python was not found on PATH. Install Python from https://www.python.org/
  exit /b 1
)
python install.py %*
exit /b %errorlevel%