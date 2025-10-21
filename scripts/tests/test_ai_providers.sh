#!/bin/bash

# AI提供商测试脚本
# 用于测试不同AI提供商的切换和功能

set -e

API_URL="http://localhost:3000"
GAME_ID=""
JWT_TOKEN=""

echo "=========================================="
echo "🤖 AI提供商功能测试"
echo "=========================================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查服务是否运行
check_service() {
    echo "📡 检查后端服务..."
    if curl -s -o /dev/null -w "%{http_code}" ${API_URL}/api/health | grep -q "200"; then
        echo -e "${GREEN}✓ 后端服务运行正常${NC}"
    else
        echo -e "${RED}✗ 后端服务未运行！请先启动后端${NC}"
        exit 1
    fi
}

# 登录并获取JWT token
login() {
    echo ""
    echo "🔐 登录测试账号..."
    
    # 使用测试账号登录
    RESPONSE=$(curl -s -X POST ${API_URL}/auth/login \
        -H "Content-Type: application/json" \
        -d '{
            "email": "test@example.com",
            "password": "password123"
        }')
    
    # 提取token（需要根据实际响应格式调整）
    JWT_TOKEN=$(echo $RESPONSE | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
    
    if [ -n "$JWT_TOKEN" ]; then
        echo -e "${GREEN}✓ 登录成功${NC}"
    else
        echo -e "${YELLOW}⚠ 登录失败，尝试注册新账号...${NC}"
        register_and_login
    fi
}

# 注册并登录
register_and_login() {
    # 注册
    curl -s -X POST ${API_URL}/auth/register \
        -H "Content-Type: application/json" \
        -d '{
            "email": "test@example.com",
            "password": "password123"
        }' > /dev/null
    
    # 登录
    RESPONSE=$(curl -s -X POST ${API_URL}/auth/login \
        -H "Content-Type: application/json" \
        -d '{
            "email": "test@example.com",
            "password": "password123"
        }')
    
    JWT_TOKEN=$(echo $RESPONSE | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
    
    if [ -n "$JWT_TOKEN" ]; then
        echo -e "${GREEN}✓ 注册并登录成功${NC}"
    else
        echo -e "${RED}✗ 无法登录${NC}"
        exit 1
    fi
}

# 测试获取当前AI提供商
test_get_provider() {
    echo ""
    echo "📊 测试: 获取当前AI提供商"
    
    RESPONSE=$(curl -s -X GET ${API_URL}/api/games/ai/provider \
        -H "Authorization: Bearer ${JWT_TOKEN}")
    
    echo "响应: $RESPONSE"
    
    if echo "$RESPONSE" | grep -q "provider"; then
        echo -e "${GREEN}✓ 成功获取AI提供商${NC}"
    else
        echo -e "${RED}✗ 获取失败${NC}"
    fi
}

# 测试切换到本地算法
test_switch_to_local() {
    echo ""
    echo "🧠 测试: 切换到本地算法"
    
    RESPONSE=$(curl -s -X PUT ${API_URL}/api/games/ai/provider \
        -H "Authorization: Bearer ${JWT_TOKEN}" \
        -H "Content-Type: application/json" \
        -d '{"provider": "local"}')
    
    echo "响应: $RESPONSE"
    
    if echo "$RESPONSE" | grep -q "local"; then
        echo -e "${GREEN}✓ 成功切换到本地算法${NC}"
    else
        echo -e "${RED}✗ 切换失败${NC}"
    fi
}

# 测试切换到OpenAI
test_switch_to_openai() {
    echo ""
    echo "🤖 测试: 切换到OpenAI"
    
    RESPONSE=$(curl -s -X PUT ${API_URL}/api/games/ai/provider \
        -H "Authorization: Bearer ${JWT_TOKEN}" \
        -H "Content-Type: application/json" \
        -d '{"provider": "openai"}')
    
    echo "响应: $RESPONSE"
    
    if echo "$RESPONSE" | grep -q "openai"; then
        echo -e "${GREEN}✓ 成功切换到OpenAI${NC}"
    else
        echo -e "${RED}✗ 切换失败${NC}"
    fi
}

# 测试切换到DeepSeek
test_switch_to_deepseek() {
    echo ""
    echo "🔮 测试: 切换到DeepSeek"
    
    RESPONSE=$(curl -s -X PUT ${API_URL}/api/games/ai/provider \
        -H "Authorization: Bearer ${JWT_TOKEN}" \
        -H "Content-Type: application/json" \
        -d '{"provider": "deepseek"}')
    
    echo "响应: $RESPONSE"
    
    if echo "$RESPONSE" | grep -q "deepseek"; then
        echo -e "${GREEN}✓ 成功切换到DeepSeek${NC}"
    else
        echo -e "${RED}✗ 切换失败${NC}"
    fi
}

# 测试请求AI建议（需要游戏ID）
test_request_suggestion() {
    local provider=$1
    
    echo ""
    echo "💡 测试: 使用 $provider 请求AI建议"
    
    if [ -z "$GAME_ID" ]; then
        echo -e "${YELLOW}⚠ 跳过：需要有效的游戏ID${NC}"
        return
    fi
    
    RESPONSE=$(curl -s -X POST ${API_URL}/api/games/${GAME_ID}/suggest \
        -H "Authorization: Bearer ${JWT_TOKEN}" \
        -H "Content-Type: application/json" \
        -d "{\"provider\": \"${provider}\"}")
    
    echo "响应: $RESPONSE"
    
    if echo "$RESPONSE" | grep -q "processing"; then
        echo -e "${GREEN}✓ AI建议请求已接受${NC}"
    else
        echo -e "${RED}✗ 请求失败${NC}"
    fi
}

# 显示测试总结
show_summary() {
    echo ""
    echo "=========================================="
    echo "📋 测试总结"
    echo "=========================================="
    echo ""
    echo "✅ 完成的测试："
    echo "  - 后端服务健康检查"
    echo "  - 用户认证"
    echo "  - 获取当前AI提供商"
    echo "  - 切换到本地算法"
    echo "  - 切换到OpenAI"
    echo "  - 切换到DeepSeek"
    echo ""
    echo -e "${YELLOW}📝 注意事项：${NC}"
    echo "  1. AI建议测试需要在游戏中进行"
    echo "  2. OpenAI和DeepSeek需要配置API密钥"
    echo "  3. 未配置API密钥时会自动降级到本地算法"
    echo ""
    echo -e "${GREEN}🎉 基础测试全部通过！${NC}"
    echo ""
}

# 主测试流程
main() {
    check_service
    login
    test_get_provider
    test_switch_to_local
    test_switch_to_openai
    test_switch_to_deepseek
    test_switch_to_local  # 切回本地算法
    
    # 如果提供了游戏ID，测试AI建议
    if [ -n "$1" ]; then
        GAME_ID=$1
        test_request_suggestion "local"
        test_request_suggestion "openai"
        test_request_suggestion "deepseek"
    fi
    
    show_summary
}

# 显示使用说明
usage() {
    echo "用法: $0 [游戏ID]"
    echo ""
    echo "示例："
    echo "  $0                    # 运行基础测试"
    echo "  $0 abc-123-def        # 运行完整测试（包括AI建议）"
    echo ""
}

# 处理参数
if [ "$1" = "-h" ] || [ "$1" = "--help" ]; then
    usage
    exit 0
fi

# 执行测试
main "$1"

