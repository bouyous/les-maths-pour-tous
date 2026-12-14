@echo off
chcp 65001 >nul
if exist "%~dp0videos\.pause" del "%~dp0videos\.pause"
echo Lancement de la generation locale (100%% gratuite, priorite CPU basse)...
echo Pour mettre en pause a tout moment : double-cliquez sur PAUSE_VIDEOS.bat
echo.
python "%~dp0scripts\generate_videos.py"
pause
