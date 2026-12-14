@echo off
chcp 65001 >nul
if exist "%~dp0videos\.pause" del "%~dp0videos\.pause"
echo.
echo ====================================================================
echo   [REPRISE ACTIVEE] La generation de videos reprend en arriere-plan
echo   (priorite CPU basse, sans ralentir votre PC).
echo ====================================================================
echo.
pause
