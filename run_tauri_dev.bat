@echo off
call "C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build\vcvars64.bat" 2>nul
cd /d "D:\yubi\kasir-app"
npx tauri dev
