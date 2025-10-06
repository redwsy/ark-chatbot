#!/bin/bash
# 聊天机器人启动脚本

echo "🚀 启动聊天机器人..."
echo "📍 当前目录: $(pwd)"

# 激活虚拟环境
echo "🔧 激活虚拟环境..."
source .venv/bin/activate

# 启动应用
echo "🌐 启动Streamlit应用..."
echo "📱 请在浏览器中访问: http://localhost:8501"
echo "⏹️  按 Ctrl+C 停止应用"
echo ""

streamlit run hello.py