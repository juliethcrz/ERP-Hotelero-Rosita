@echo off
SET PGPASSWORD=3202223455Lj.
SET PSQL="C:\Program Files\PostgreSQL\18\bin\psql.exe"
SET OUT=C:\Users\User\Documents\Cowork\04_Estudios_ADSI\Bitacora_05\ERP_Hotelero\db_status.txt

echo Verificando BD hotel_rosita... > %OUT%
%PSQL% -U postgres -d hotel_rosita -c "\dt" >> %OUT% 2>&1
echo. >> %OUT%
echo Conteo de tablas: >> %OUT%
%PSQL% -U postgres -d hotel_rosita -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='public';" >> %OUT% 2>&1
