import os
import streamlit as st
from openai import OpenAI

# 设置页面标题和配置
st.set_page_config(
    page_title="Ark 对话机器人", 
    page_icon="🤖",
    layout="wide",
    initial_sidebar_state="expanded"
)

# 自定义CSS样式
st.markdown("""
<style>
    .main-header {
        text-align: center;
        padding: 1rem 0;
        background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
        color: white;
        border-radius: 10px;
        margin-bottom: 2rem;
    }
    .chat-message {
        padding: 1rem;
        border-radius: 10px;
        margin: 0.5rem 0;
        border-left: 4px solid #667eea;
    }
    .user-message {
        background-color: #f0f2f6;
        border-left-color: #667eea;
    }
    .assistant-message {
        background-color: #e8f4fd;
        border-left-color: #764ba2;
    }
    .stButton > button {
        background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        border-radius: 20px;
        padding: 0.5rem 2rem;
        font-weight: bold;
    }
</style>
""", unsafe_allow_html=True)

# 主标题
st.markdown("""
<div class="main-header">
    <h1>🤖 Ark 对话机器人</h1>
    <p>智能对话助手 - 支持文字和图片输入</p>
</div>
""", unsafe_allow_html=True)

# 读取 API Key
# api_key = os.environ.get("ARK_API_KEY")
# if not api_key:
#     st.error("请先在环境变量中设置 ARK_API_KEY")
#     st.stop()

# 初始化 Ark 客户端
client = OpenAI(
    base_url="https://ark.cn-beijing.volces.com/api/v3",
    api_key="a9de24f1-5f07-4766-aec1-f991cb6ff2eb",
)

# 侧边栏功能
with st.sidebar:
    st.markdown("## 🛠️ 功能面板")
    
    # 聊天统计
    if "messages" in st.session_state:
        message_count = len(st.session_state.messages)
        st.metric("💬 消息数量", message_count)
    
    # 清空聊天记录
    if st.button("🗑️ 清空聊天记录", type="secondary"):
        st.session_state.messages = []
        st.rerun()
    
    st.markdown("---")
    
    # 使用说明
    st.markdown("### 📖 使用说明")
    st.markdown("""
    1. **文字对话**: 直接在输入框中输入问题
    2. **图片对话**: 输入图片URL地址
    3. **清空记录**: 点击左侧按钮清空聊天历史
    4. **保存对话**: 可以复制重要对话内容
    """)
    
    # 快捷指令
    st.markdown("### ⚡ 快捷指令")
    if st.button("👋 打招呼"):
        st.session_state.messages.append({
            "role": "user", 
            "content": "你好！"
        })
        st.rerun()
    
    if st.button("❓ 询问功能"):
        st.session_state.messages.append({
            "role": "user", 
            "content": "你能帮我做什么？"
        })
        st.rerun()

# 聊天历史
if "messages" not in st.session_state:
    st.session_state.messages = []

# 展示历史消息
for i, msg in enumerate(st.session_state.messages):
    with st.chat_message(msg["role"]):
        # 显示消息内容
        if "image_url" in msg:
            st.image(msg["image_url"])
        
        # 显示文字内容
        st.markdown(msg["content"])
        
        # 显示时间戳（如果有的话）
        if "timestamp" in msg:
            st.caption(f"🕐 {msg['timestamp']}")
        else:
            # 为旧消息添加时间戳
            import datetime
            msg["timestamp"] = datetime.datetime.now().strftime("%H:%M:%S")
            st.caption(f"🕐 {msg['timestamp']}")

# 输入区
st.markdown("### 💬 开始对话")

with st.form("chat_form", clear_on_submit=True):
    col1, col2 = st.columns([3, 1])
    
    with col1:
        user_input = st.text_area(
            "请输入你的问题：", 
            key="input",
            height=100,
            placeholder="在这里输入你的问题..."
        )
    
    with col2:
        st.markdown("**📷 图片输入**")
        image_url = st.text_input(
            "图片URL：", 
            key="img_url",
            placeholder="https://example.com/image.jpg"
        )
    
    # 发送按钮
    submitted = st.form_submit_button(
        "🚀 发送消息", 
        type="primary",
        use_container_width=True
    )

if submitted and user_input:
    # 添加时间戳
    import datetime
    current_time = datetime.datetime.now().strftime("%H:%M:%S")
    
    # 记录用户消息
    user_msg = {
        "role": "user", 
        "content": user_input,
        "timestamp": current_time
    }
    if image_url:
        user_msg["image_url"] = image_url
    st.session_state.messages.append(user_msg)

    # 构造 messages
    msg_content = []
    if image_url:
        msg_content.append({
            "type": "image_url",
            "image_url": {"url": image_url}
        })
    msg_content.append({"type": "text", "text": user_input})

    # 调用 Ark API
    with st.spinner("🤖 AI正在思考中..."):
        try:
            response = client.chat.completions.create(
                model="ep-20250718192132-78fk5",
                messages=[{
                    "role": "user",
                    "content": msg_content
                }]
            )
            reply = response.choices[0].message.content
            
            # 记录机器人回复
            st.session_state.messages.append({
                "role": "assistant", 
                "content": reply,
                "timestamp": current_time
            })
            
            st.success("✅ 回复成功！")
            
        except Exception as e:
            error_msg = f"❌ 接口调用出错: {str(e)}"
            st.session_state.messages.append({
                "role": "assistant", 
                "content": error_msg,
                "timestamp": current_time
            })
            st.error(error_msg)

    # 刷新页面显示
    st.rerun() 