@echo off
echo Starting Urban Air Quality Backend and Frontend...
start "Air Quality Backend" cmd /k "cd /d "%~dp0backend" && python manage.py runserver 0.0.0.0:8000"
start "Air Quality Frontend" cmd /k "cd /d "%~dp0frontend" && npm.cmd run dev"
echo Servers started in separate windows!
echo Open your browser at: http://localhost:5173
pause
