#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
测试API连接
"""

from openai import OpenAI
import sys

def test_api():
    print("🔍 正在测试API连接...")
    
    # 使用你的API配置
    client = OpenAI(
        base_url="https://ark.cn-beijing.volces.com/api/v3",
        api_key="a9de24f1-5f07-4766-aec1-f991cb6ff2eb",
    )
    
    try:
        # 发送一个简单的测试消息
        response = client.chat.completions.create(
            model="ep-20250718192132-78fk5",
            messages=[{
                "role": "user",
                "content": "你好，这是一个测试消息。"
            }]
        )
        
        reply = response.choices[0].message.content
        print("✅ API连接成功！")
        print(f"🤖 AI回复: {reply}")
        return True
        
    except Exception as e:
        print(f"❌ API连接失败: {e}")
        return False

if __name__ == "__main__":
    test_api()