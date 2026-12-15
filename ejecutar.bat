@echo off
title Panel de Obras - servidor de desarrollo
cd /d "%~dp0"
if not exist node_modules goto sin_instalar
echo ==========================================
echo   Panel en http://localhost:5173/panel-obras-react/
echo   Usa la API publicada en Render (ver .env.example)
echo   Para detenerlo: cierra esta ventana
echo ==========================================
start "" cmd /c "timeout /t 4 >nul & start http://localhost:5173/panel-obras-react/"
call npm run dev
pause
exit /b 0

:sin_instalar
echo Primero ejecuta instalar.bat
pause
exit /b 1
