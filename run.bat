@echo off
setlocal
echo Starting Relux frontend and website API...
start "Relux Frontend" cmd /k "cd /d ""%~dp0frontend"" && call run.bat"
start "Relux Website API" cmd /k "cd /d ""%~dp0Roblox\Roblox.Website"" && dotnet run --configuration Release"
echo.
echo Frontend: http://localhost:3000
echo Website API: http://localhost:5000 (if configured for this port)
echo The API requires its local appsettings.json and database/cache services to be configured first.
echo Close the two terminal windows to stop Relux.
