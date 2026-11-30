@echo off

REM Go to the project directory
cd /d D:\LinguaContext

REM Stop the database
echo Stopping Database...
bash backend/docker/database.sh down

echo Database stop command finished!