@echo off
echo ========================================
echo Starting Backend Server...
echo ========================================
echo.

cd backend

echo Checking dependencies...
call npm install

echo.
echo Starting server on http://localhost:3001
echo.
echo Keep this window open while using the extension!
echo Press Ctrl+C to stop the server
echo.

call npm run dev
