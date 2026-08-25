@echo off
echo ============================================
echo  ERP Hotel y Restaurante Rosita
echo  Reiniciando servidor en puerto 3000...
echo ============================================

:: Matar proceso que ocupa el puerto 3000 (si existe)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000 " ^| findstr "LISTENING"') do (
    echo Deteniendo proceso PID %%a en puerto 3000...
    taskkill /F /PID %%a >nul 2>&1
)

:: Esperar a que el puerto quede libre
timeout /t 2 /nobreak >nul

:: Borrar log anterior
if exist server.log del server.log

:: Iniciar servidor
echo Iniciando servidor...
node server.js

