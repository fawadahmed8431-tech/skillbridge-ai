@echo off
echo ========================================================
echo  SkillBridge AI: Starting React Frontend (Port 3000)
echo ========================================================
cd /d "%~dp0\frontend"
call npm.cmd run dev
pause
