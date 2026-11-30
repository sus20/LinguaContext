@echo off

REM Go to the project directory
cd /d D:\LinguaContext

REM Start the database
bash backend/docker/database.sh up

REM Start the backend in a new CMD window
cd backend
start cmd /k "venv\Scripts\python.exe -m uvicorn app.main:app --reload"

REM Start the frontend in a new CMD window
cd ..\frontend
start cmd /k "npm run dev"

echo LinguaContext started!