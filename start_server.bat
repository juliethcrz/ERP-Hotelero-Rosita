@echo off
cd /d "C:\Users\User\Documents\Cowork\04_Estudios_ADSI\Bitacora_05\ERP_Hotelero"
if exist server.log del server.log
start "ERP-Rosita" /MIN cmd /c "node server.js 1>server.log 2>&1"
timeout /t 6 /nobreak > nul
echo Servidor iniciado. Revisa server.log
