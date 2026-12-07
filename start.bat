@echo off
chcp 65001 >nul
cd /d "%~dp0"

if not exist "node_modules" (
    echo Устанавливаю зависимости...
    call npm install
    if errorlevel 1 (
        echo Ошибка при установке зависимостей.
        pause
        exit /b 1
    )
)

echo Запускаю HOTEL SPA...
call npm run dev -- --open
pause
