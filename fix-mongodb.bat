@echo off
title Fix MongoDB FTDC Crash (Resinera)

:: Auto-request Administrator privileges if not elevated
net session >nul 2>&1
if %errorlevel% neq 0 (
  echo Requesting Administrator permission...
  powershell -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)

echo ========================================
echo   Fixing MongoDB Crash (One-Time Setup)
echo ========================================
echo.

echo [1/3] Removing locked diagnostic temp files...
del /f /q "C:\Program Files\MongoDB\Server\9.0\data\diagnostic.data\metrics.interim*" 2>nul

echo [2/3] Disabling crashing diagnostic capture in mongod.cfg...
findstr /i "diagnosticDataCollectionEnabled" "C:\Program Files\MongoDB\Server\9.0\bin\mongod.cfg" >nul
if errorlevel 1 (
  echo.>> "C:\Program Files\MongoDB\Server\9.0\bin\mongod.cfg"
  echo setParameter:>> "C:\Program Files\MongoDB\Server\9.0\bin\mongod.cfg"
  echo   diagnosticDataCollectionEnabled: false>> "C:\Program Files\MongoDB\Server\9.0\bin\mongod.cfg"
  echo Added diagnosticDataCollectionEnabled: false
) else (
  echo Already configured!
)

echo [3/3] Starting MongoDB service...
net start MongoDB
timeout /t 4 >nul
sc query MongoDB | find "STATE"

echo.
echo Done! If STATE says RUNNING, you can now double-click start-resinera.bat!
pause
