@echo off
echo ========================================================
echo  SkillBridge AI: Starting Flask Backend (MySQL Exclusive)
echo ========================================================
cd /d "%~dp0"

:: Ensure MySQL is listening on port 3306
netstat -ano | findstr :3306 >nul
if %errorlevel% neq 0 (
    echo Starting MySQL Server on port 3306...
    if exist "C:\Users\fawad\mysql-server\mariadb-11.4.5-winx64\bin\mysqld.exe" (
        start "MySQL Server Daemon" /min "C:\Users\fawad\mysql-server\mariadb-11.4.5-winx64\bin\mysqld.exe" --datadir="C:\Users\fawad\mysql-server\data" --port=3306
        timeout /t 2 >nul
    )
)

call .\venv\Scripts\activate
python backend\app.py
pause
