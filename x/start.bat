@echo off
REM Sunucunun bulunduğu klasöre geç
cd /d C:\addon\mahmudium\x

REM LAN IP'yi bul
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /R /C:"IPv4 Address"') do set ip=%%a
set ip=%ip: =%

echo LAN IP'niz: %ip%
echo Sunucu baslatiliyor...

REM Node'u başlat
node server.js

pause