@echo off
title VoxFlow English TTS Reader
cd /d "%~dp0"

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [Error] Node.js not found. Please install Node.js LTS from https://nodejs.org/
    pause
    exit /b 1
)

rem First run: create a desktop shortcut with the VoxFlow icon
if not exist "%USERPROFILE%\Desktop\VoxFlow.lnk" (
    powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\VoxFlow.lnk'); $s.TargetPath='%~dp0start-voxflow.bat'; $s.WorkingDirectory='%~dp0'; $s.IconLocation='%~dp0voxflow.ico'; $s.Description='VoxFlow English TTS Reader'; $s.Save()" >nul 2>&1
    echo Desktop shortcut "VoxFlow" created.
)

netstat -ano | findstr ":3456 " | findstr "LISTENING" >nul 2>&1
if %errorlevel% neq 0 (
    if not exist "node_modules\" (
        echo First run: installing dependencies, please wait...
        call npm install
    )
    echo Starting VoxFlow server...
    start "VoxFlow TTS Server" /min cmd /c "node server.mjs"
    timeout /t 2 /nobreak >nul
)

echo Opening VoxFlow in your browser: http://localhost:3456
start "" "http://localhost:3456"
