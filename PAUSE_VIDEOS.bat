@echo off
chcp 65001 >nul
if not exist "%~dp0videos" mkdir "%~dp0videos"
echo PAUSE > "%~dp0videos\.pause"
echo.
echo ====================================================================
echo   [PAUSE ACTIVEE] La generation de videos est mise en pause !
echo   Votre ordinateur retrouve 100 %% de ses performances immediatement.
echo   Double-cliquez sur REPRENDRE_VIDEOS.bat quand vous voulez reprendre.
echo ====================================================================
echo.
pause
