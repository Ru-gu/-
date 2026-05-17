@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ========================================
echo   Schulte Grid 舒尔特方格
echo ========================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Node.js，请先安装: https://nodejs.org/
    pause
    exit /b 1
)

if not exist "node_modules\" (
    echo 正在安装依赖，请稍候...
    call npm install
    if errorlevel 1 (
        echo [错误] npm install 失败
        pause
        exit /b 1
    )
    echo.
)

echo 正在启动服务...
echo 启动后请在浏览器打开: http://localhost:3001
echo 按 Ctrl+C 可停止服务
echo.

node server.js
pause
