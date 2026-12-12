@echo off
REM Works from Command Prompt and PowerShell:  run.cmd -H2   (no MySQL)   or   run.cmd   (MySQL)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0run.ps1" %*
