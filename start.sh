#!/bin/bash

echo "🎵 歌曲伴奏谱生成器启动器"
echo "================================"
echo

# 检查Python是否安装
if ! command -v python3 &> /dev/null; then
    if ! command -v python &> /dev/null; then
        echo "❌ 未找到Python，请先安装Python 3.6或更高版本"
        echo "macOS: brew install python3"
        echo "Ubuntu/Debian: sudo apt install python3"
        echo "CentOS/RHEL: sudo yum install python3"
        exit 1
    else
        PYTHON_CMD="python"
    fi
else
    PYTHON_CMD="python3"
fi

echo "✅ Python已安装"
echo "🚀 启动服务器..."
echo

# 启动Python服务器
$PYTHON_CMD start_server.py