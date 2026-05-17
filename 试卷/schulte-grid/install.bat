@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo 正在安装依赖...
call npm install
if errorlevel 1 (
    echo [错误] 安装失败
    pause
    exit /b 1
)
echo.
echo 安装完成！双击 start.bat 或运行 npm start 即可启动。
pause
