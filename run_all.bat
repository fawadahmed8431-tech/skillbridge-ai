@echo off
echo ========================================================
echo  SkillBridge AI: Starting Full Stack Web Application
echo ========================================================

:: Ensure MySQL is listening on port 3306
netstat -ano | findstr :3306 >nul
if %errorlevel% neq 0 (
    echo Starting MySQL Server on port 3306...
    if exist "C:\Users\fawad\mysql-server\mariadb-11.4.5-winx64\bin\mysqld.exe" (
        start "MySQL Server Daemon" /min "C:\Users\fawad\mysql-server\mariadb-11.4.5-winx64\bin\mysqld.exe" --datadir="C:\Users\fawad\mysql-server\data" --port=3306
        timeout /t 2 >nul
    )
)

start "SkillBridge Backend (Flask:5000)" cmd /k "%~dp0run_backend.bat"
timeout /t 2 >nul
start "SkillBridge Frontend (React:3000)" cmd /k "%~dp0run_frontend.bat"
echo.
echo Application launch initiated!
echo Database: MySQL on 127.0.0.1:3306/skillbridge_db
echo Frontend: http://localhost:3000
echo Backend API: http://127.0.0.1:5000/api/health
echo ========================================================
