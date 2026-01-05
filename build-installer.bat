@echo off
echo.
echo ============================================
echo   Claude Code Desktop - Build Installer
echo   by ZEN AI Co
echo ============================================
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

echo [1/4] Installing dependencies...
call npm install

echo.
echo [2/4] Installing electron-builder...
call npm install electron-builder --save-dev

echo.
echo [3/4] Building Windows installer...
call npm run build:win

echo.
echo [4/4] Done!
echo.
echo ============================================
echo   Build complete!
echo   
echo   Your installer is in the dist/ folder:
echo   dist/Claude-Code-Desktop-Setup-1.0.0.exe
echo ============================================
echo.

:: Open the dist folder
explorer dist

pause

