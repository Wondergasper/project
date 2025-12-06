@echo off
echo Starting RecycleLink Africa backend server...

REM Navigate to backend directory
cd backend

REM Install dependencies if not already installed
npm install

REM Start the development server
npm run dev