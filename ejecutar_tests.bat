@echo off
title Tests - Panel de Obras
cd /d "%~dp0"
if not exist node_modules goto sin_instalar
call npm test
pause
exit /b 0

:sin_instalar
echo Primero ejecuta instalar.bat
pause
exit /b 1
