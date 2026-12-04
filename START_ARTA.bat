@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ============================================================
echo   ARTA V2 — Alternative C (Luxury Minimalist Monochrome)
echo ============================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js tidak ditemukan. Silakan instal Node.js LTS terlebih dahulu.
    pause
    exit /b 1
)

where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] npm tidak ditemukan. Pastikan instalasi Node.js lengkap.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [INFO] Folder node_modules belum tersedia. Menginstal dependencies...
    call npm install
    if !errorlevel! neq 0 (
        echo [ERROR] Gagal menjalankan npm install. Periksa koneksi internet atau log npm.
        pause
        exit /b 1
    )
)

set "PORT=5173"
netstat -ano | findstr ":5173 " | findstr "LISTENING" >nul 2>nul
if %errorlevel% equ 0 (
    echo [WARN] Port 5173 sedang digunakan. Beralih ke port 5174...
    set "PORT=5174"
    netstat -ano | findstr ":5174 " | findstr "LISTENING" >nul 2>nul
    if %errorlevel% equ 0 (
        echo [WARN] Port 5174 juga sedang digunakan. Beralih ke port 5175...
        set "PORT=5175"
    )
)

echo [INFO] Menjalankan Arta V2 development server pada http://localhost:%PORT%/ ...
start "" http://localhost:%PORT%/
call npm run dev -- --port %PORT% --strictPort

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Development server berhenti dengan error ^(kode %errorlevel%^).
    pause
    exit /b 1
)
