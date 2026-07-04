@echo off
echo ============================================
echo   Kasir App - Development Mode (Tauri)
echo ============================================
call "C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build\vcvars64.bat" 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Visual Studio environment setup failed.
    echo Pastikan Visual Studio 2022 dengan C++ Build Tools sudah terinstall.
    pause
    exit /b 1
)
echo.
echo Starting Tauri development server...
echo Aplikasi desktop akan terbuka dalam beberapa menit (kompilasi Rust pertama kali memakan waktu).
echo.
cd /d "%~dp0"
npx tauri dev
