@echo off
echo Starting DeCharge Development Environment...
echo.

echo [1/3] Starting Mock API Server...
start "DeCharge API Server" cmd /k "cd server && npm start"

echo [2/3] Waiting for API server to start...
timeout /t 3 /nobreak > nul

echo [3/3] Starting Next.js Frontend...
start "DeCharge Frontend" cmd /k "cd app && npm run dev"

echo.
echo DeCharge is starting up!
echo - API Server: http://localhost:3001
echo - Frontend: http://localhost:3000
echo.
echo Press any key to exit...
pause > nul





