@echo off
setlocal
cd /d "%~dp0"
if not exist "config.json" (
    echo Creating local frontend config from config.example.json...
    copy /Y "config.example.json" "config.json" >nul
)
if not exist "node_modules" (
    echo Installing frontend dependencies. This may take a few minutes...
    call npm install
    if errorlevel 1 (
        echo npm install failed. Check that Node.js and npm are installed.
        pause
        exit /b 1
    )
)
call npm run dev
