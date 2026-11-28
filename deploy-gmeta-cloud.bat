@echo off
cd /d "%~dp0"
echo ==========================================
echo       GMETA AI - FREE CLOUD DEPLOYMENT
echo ==========================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install the LTS version from https://nodejs.org/
  pause
  exit /b 1
)
call npm install
if errorlevel 1 goto failed
call npx wrangler login
if errorlevel 1 goto failed
call npx wrangler deploy
if errorlevel 1 goto failed
echo.
echo Deployment command completed. Open the workers.dev URL shown above.
pause
exit /b 0
:failed
echo.
echo Deployment did not complete. Read the error above and retry.
pause
exit /b 1
