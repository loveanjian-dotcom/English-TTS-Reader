@echo off
cd /d "%~dp0"

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [Error] Node.js not found. Please install Node.js LTS from https://nodejs.org/
    pause
    exit /b 1
)

netstat -ano | findstr ":3456 " | findstr "LISTENING" >nul 2>&1
if %errorlevel% neq 0 (
    if not exist "node_modules\" (
        echo First run: installing dependencies...
        call npm install
    )
    start "VoxFlow TTS Server" /min cmd /c "node server.mjs"
    timeout /t 2 /nobreak >nul
)

start "" "http://localhost:3456"
