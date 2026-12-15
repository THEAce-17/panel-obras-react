@echo off
title Instalar Panel de Obras (React)
cd /d "%~dp0"
echo ==========================================
echo   Instalando Panel de Obras (React)
echo ==========================================
echo.

where node >nul 2>nul
if not errorlevel 1 goto con_node
echo Node.js no esta instalado. Intentando instalarlo con winget...
where winget >nul 2>nul
if errorlevel 1 goto sin_winget
winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
echo.
echo Node.js instalado. CIERRA esta ventana y vuelve a ejecutar instalar.bat
pause
exit /b 0

:con_node
for /f "delims=" %%v in ('node --version') do echo [OK] Node.js %%v
echo Instalando dependencias, puede tardar unos minutos...
call npm install
if errorlevel 1 goto error
echo.
echo ==========================================
echo   LISTO. Ahora ejecuta: ejecutar.bat
echo ==========================================
pause
exit /b 0

:sin_winget
echo Descarga Node.js LTS desde https://nodejs.org/ e instalalo.
echo Luego vuelve a ejecutar instalar.bat
start "" https://nodejs.org/
pause
exit /b 1

:error
echo [ERROR] Algo fallo. Copia el mensaje de arriba y envialo a Claude.
pause
exit /b 1
