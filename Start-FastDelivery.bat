@echo off
powershell.exe -NoProfile -File "%~dp0scripts\local.ps1" start
if errorlevel 1 pause
