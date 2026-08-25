@echo off
SET PGPASSWORD=3202223455Lj.
SET PSQL="C:\Program Files\PostgreSQL\18\bin\psql.exe"
SET PROYECTO=C:\Users\User\Documents\Cowork\04_Estudios_ADSI\Bitacora_05\ERP_Hotelero

echo =====================================================
echo   ERP Hotel y Restaurante Rosita — Setup BD
echo =====================================================
echo.

echo [1/3] Creando base de datos hotel_rosita...
%PSQL% -U postgres -c "CREATE DATABASE hotel_rosita WITH ENCODING='UTF8';" 2>NUL
IF %ERRORLEVEL% EQU 0 (
    echo     OK - Base de datos creada
) ELSE (
    echo     OK - La base de datos ya existe o fue creada
)

echo.
echo [2/3] Ejecutando esquema (tablas)...
%PSQL% -U postgres -d hotel_rosita -f "%PROYECTO%\sql\01_schema.sql"
echo     OK - Esquema aplicado

echo.
echo [3/3] Cargando datos de prueba...
%PSQL% -U postgres -d hotel_rosita -f "%PROYECTO%\sql\02_seeds.sql"
echo     OK - Datos cargados

echo.
echo =====================================================
echo   LISTO. Ahora ejecuta: node server.js
echo =====================================================
pause
