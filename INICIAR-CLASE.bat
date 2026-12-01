@echo off
chcp 65001 >nul
title Clase Intervenciones en DO
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Falta instalar Node.js. Descargalo de https://nodejs.org ^(version LTS^), instalalo y vuelve a abrir este archivo.
  echo.
  pause
  exit /b
)
if not exist node_modules (
  echo Instalando por primera vez. Esto tarda uno o dos minutos...
  call npm install
)
echo.
echo ================================================================
echo  La clase se abrira en el navegador.
echo  Para los celulares usa la direccion "Network" que aparece abajo
echo  (ejemplo: http://192.168.1.20:5173). Misma red Wi-Fi.
echo  Para cerrar la clase, cierra esta ventana.
echo ================================================================
echo.
call npm run dev
pause
