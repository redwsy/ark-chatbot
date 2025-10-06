@echo off
echo 🎵 歌曲伴奏谱生成器启动器
echo ================================
echo.

REM 检查Python是否安装
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 未找到Python，请先安装Python 3.6或更高版本
    echo 下载地址: https://www.python.org/downloads/
    pause
    exit /b 1
)

echo ✅ Python已安装
echo 🚀 启动服务器...
echo.

REM 启动Python服务器
python start_server.py

pause