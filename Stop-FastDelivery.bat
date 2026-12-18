@echo off
powershell.exe -NoProfile -File "%~dp0scripts\local.ps1" stop
if errorlevel 1 pause
