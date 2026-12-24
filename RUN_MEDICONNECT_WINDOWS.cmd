@echo off
setlocal
cd /d "%~dp0"
echo ==============================
echo MediConnect v1.1 - App startup
 echo ==============================
if not exist package.json (
 echo ERROR: package.json missing. Place this CMD in the inner MediConnect directory.
 pause
 exit /b 1
)
where node >nul 2>&1 || (echo ERROR: Install Node.js first. & pause & exit /b 1)
where npm >nul 2>&1 || (echo ERROR: npm not found. & pause & exit /b 1)
if not exist node_modules (
 echo Installing dependencies...
 call npm install || (echo Failed to install dependencies. & pause & exit /b 1)
)
echo Starting Expo...
call npx expo start -c
pause
endlocal
