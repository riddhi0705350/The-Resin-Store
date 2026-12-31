@echo off
title Resinera Launcher
echo ========================================
echo    Starting Resinera (Backend + Frontend)
echo ========================================
echo.

echo [1/2] Starting Resinera Backend (auto-starts MongoDB, port 8000)...
start "Resinera Backend" cmd /k "cd /d "%~dp0backend" && npm start"

timeout /t 4 >nul

echo [2/2] Starting Resinera Frontend (port 5173)...
start "Resinera Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

timeout /t 3 >nul
start http://localhost:5173
echo.
echo Resinera is running at http://localhost:5173
