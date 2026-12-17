@echo off
cd /d "%~dp0"
if exist "..\Версии IT-Studio\" node scripts\snapshot.mjs
node scripts\serve.mjs
pause
