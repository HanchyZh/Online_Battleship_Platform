#!/bin/bash

echo "=========================================="
echo "🔍 AI配置检查"
echo "=========================================="
echo ""

# 检查 .env 文件是否存在
if [ ! -f "backend/.env" ]; then
    echo "❌ backend/.env 文件不存在"
    echo ""
    echo "💡 创建.env文件："
    echo "  cp backend/env.example backend/.env"
    exit 1
fi

# 检查 DeepSeek
echo "📊 DeepSeek配置:"
DEEPSEEK_KEY=$(grep "DEEPSEEK_API_KEY" backend/.env | cut -d'=' -f2)
if [ -n "$DEEPSEEK_KEY" ] && [ "$DEEPSEEK_KEY" != "" ]; then
    if [[ "$DEEPSEEK_KEY" == sk-* ]]; then
        echo "  ✅ API密钥已配置"
        KEY_PREFIX=$(echo "$DEEPSEEK_KEY" | cut -c1-10)
        echo "  🔑 密钥前缀: ${KEY_PREFIX}..."
    else
        echo "  ⚠️  API密钥格式可能不正确（应以sk-开头）"
        echo "  🔑 当前值: $DEEPSEEK_KEY"
    fi
else
    echo "  ❌ API密钥未配置或为空"
fi

echo ""

# 检查 OpenAI
echo "📊 OpenAI配置:"
OPENAI_KEY=$(grep "OPENAI_API_KEY" backend/.env | cut -d'=' -f2)
if [ -n "$OPENAI_KEY" ] && [ "$OPENAI_KEY" != "" ]; then
    if [[ "$OPENAI_KEY" == sk-* ]]; then
        echo "  ✅ API密钥已配置"
        KEY_PREFIX=$(echo "$OPENAI_KEY" | cut -c1-10)
        echo "  🔑 密钥前缀: ${KEY_PREFIX}..."
    else
        echo "  ⚠️  API密钥格式可能不正确（应以sk-开头）"
        echo "  🔑 当前值: $OPENAI_KEY"
    fi
else
    echo "  ❌ API密钥未配置或为空"
fi

echo ""

# 检查默认提供商
echo "📊 默认AI提供商:"
AI_PROVIDER=$(grep "AI_PROVIDER" backend/.env | cut -d'=' -f2 | tr -d ' ')
if [ -n "$AI_PROVIDER" ]; then
    echo "  🎯 当前设置: $AI_PROVIDER"
else
    echo "  ℹ️  未设置（将使用 local）"
    AI_PROVIDER="local"
fi

echo ""
echo "=========================================="
echo "💡 建议"
echo "=========================================="

# 检查哪些可用
HAS_DEEPSEEK=0
HAS_OPENAI=0

[ -n "$DEEPSEEK_KEY" ] && [[ "$DEEPSEEK_KEY" == sk-* ]] && HAS_DEEPSEEK=1
[ -n "$OPENAI_KEY" ] && [[ "$OPENAI_KEY" == sk-* ]] && HAS_OPENAI=1

if [ $HAS_DEEPSEEK -eq 0 ] && [ $HAS_OPENAI -eq 0 ]; then
    echo "❌ 未配置任何外部AI提供商"
    echo ""
    echo "✅ 当前可用: 本地算法（免费、快速）"
    echo ""
    echo "📝 配置外部AI："
    echo ""
    echo "  DeepSeek（性价比高）："
    echo "    1. 访问: https://platform.deepseek.com/api_keys"
    echo "    2. 获取API密钥"
    echo "    3. 运行: echo 'DEEPSEEK_API_KEY=sk-你的密钥' >> backend/.env"
    echo "    4. 重启后端: cd backend && npm run start:dev"
    echo ""
    echo "  OpenAI（功能强大）："
    echo "    1. 访问: https://platform.openai.com/api-keys"
    echo "    2. 获取API密钥"
    echo "    3. 运行: echo 'OPENAI_API_KEY=sk-你的密钥' >> backend/.env"
    echo "    4. 重启后端: cd backend && npm run start:dev"
elif [ $HAS_DEEPSEEK -eq 1 ] && [ $HAS_OPENAI -eq 0 ]; then
    echo "✅ DeepSeek 已配置"
    echo "ℹ️  OpenAI 未配置"
    echo ""
    if [ "$AI_PROVIDER" = "deepseek" ]; then
        echo "🎯 当前使用 DeepSeek"
    else
        echo "💡 可以设置: AI_PROVIDER=deepseek"
    fi
elif [ $HAS_DEEPSEEK -eq 0 ] && [ $HAS_OPENAI -eq 1 ]; then
    echo "ℹ️  DeepSeek 未配置"
    echo "✅ OpenAI 已配置"
    echo ""
    if [ "$AI_PROVIDER" = "openai" ]; then
        echo "🎯 当前使用 OpenAI"
    else
        echo "💡 可以设置: AI_PROVIDER=openai"
    fi
else
    echo "✅ DeepSeek 和 OpenAI 都已配置"
    echo ""
    echo "🎯 当前默认使用: $AI_PROVIDER"
    echo ""
    echo "💡 你可以在游戏中随时切换AI提供商"
fi

echo ""
echo "=========================================="
echo "🎮 游戏中使用"
echo "=========================================="
echo ""
echo "1. 启动游戏"
echo "2. 进入游戏页面"
echo "3. 在右侧找到 \"AI 助手\" 面板"
echo "4. 点击选择AI提供商:"
echo "   🧠 本地算法 - 免费快速"
if [ $HAS_OPENAI -eq 1 ]; then
    echo "   🤖 OpenAI GPT-4 - 已配置 ✅"
else
    echo "   🤖 OpenAI GPT-4 - 未配置 ❌"
fi
if [ $HAS_DEEPSEEK -eq 1 ]; then
    echo "   🔮 DeepSeek - 已配置 ✅"
else
    echo "   🔮 DeepSeek - 未配置 ❌"
fi
echo "5. 点击 \"获取AI建议\""
echo ""
echo "=========================================="

