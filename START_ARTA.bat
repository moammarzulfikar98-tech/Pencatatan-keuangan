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

rem Vite memuat .env.local dengan prioritas di atas .env.
set "CONFIG_FILE="
if exist ".env.local" set "CONFIG_FILE=.env.local"
if not defined CONFIG_FILE if exist ".env" set "CONFIG_FILE=.env"
set "CONFIG_OK=0"
if defined CONFIG_FILE (
    findstr /r /c:"^VITE_SUPABASE_URL=[^=][^=]*" "%CONFIG_FILE%" | findstr /v /c:"your_supabase_project_url" >nul 2>nul
    if not errorlevel 1 (
        findstr /r /c:"^VITE_SUPABASE_ANON_KEY=[^=][^=]*" "%CONFIG_FILE%" | findstr /v /c:"your_supabase_publishable_key" >nul 2>nul
        if not errorlevel 1 set "CONFIG_OK=1"
    )
)
if "%CONFIG_OK%"=="0" (
    echo [ERROR] Konfigurasi Supabase belum tersedia.
    echo.
    echo Arta memerlukan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.
    echo Panduan: salin .env.example menjadi .env.local, isi nilainya,
    echo lalu jalankan START_ARTA.bat kembali.
    echo.
    choice /c YN /n /m "Buat .env.local dari .env.example sekarang? [Y/N] "
    if errorlevel 2 exit /b 1
    if not exist ".env.example" (
        echo [ERROR] .env.example tidak ditemukan.
        pause
        exit /b 1
    )
    copy /y ".env.example" ".env.local" >nul
    echo [OK] .env.local dibuat sebagai template. Isi nilainya lalu ulangi launcher.
    pause
    exit /b 1
)

echo [OK] Konfigurasi Supabase ditemukan di %CONFIG_FILE%.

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
