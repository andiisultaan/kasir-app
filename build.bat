@echo off
echo ============================================
echo   Kasir App - Build Production (Tauri)
echo ============================================
call "C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build\vcvars64.bat" 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Visual Studio environment setup failed.
    pause
    exit /b 1
)
echo.
echo Building production app... (bisa memakan waktu 5-15 menit)
echo.
cd /d "%~dp0"
npx tauri build
echo.
echo Build selesai! Installer ada di: src-tauri\target\release\bundle\
pause
