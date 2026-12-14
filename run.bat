@echo off
setlocal
echo Starting Relux frontend and website API...
start "Relux Frontend" cmd /k "cd /d ""%~dp0frontend"" && npm run dev"
start "Relux Website API" cmd /k "cd /d ""%~dp0Roblox\Roblox.Website"" && dotnet run --configuration Release"
echo.
echo Frontend: http://localhost:3000
echo Website API: http://localhost:5000 (if configured for this port)
echo Close the two terminal windows to stop Relux.
