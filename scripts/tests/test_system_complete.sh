#!/bin/bash

echo "🧪 完整系统测试"
echo "================"

# 设置变量
COOKIES_FILE="system_test_cookies.txt"
API_URL="http://localhost:3000"
FRONTEND_URL="http://localhost:3001"

# 清理之前的cookies
rm -f $COOKIES_FILE

echo "1. 测试后端健康检查..."
HEALTH_RESPONSE=$(curl -s -X GET $API_URL/api/health)
echo "健康检查: $HEALTH_RESPONSE"

echo "2. 测试前端页面..."
FRONTEND_RESPONSE=$(curl -s -X GET $FRONTEND_URL/login | grep -o "Battleship Login" | head -1)
echo "前端页面: $FRONTEND_RESPONSE"

echo "3. 注册测试用户..."
REGISTER_RESPONSE=$(curl -s -X POST $API_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"systemtest@example.com","password":"password123"}' \
  -c $COOKIES_FILE)

echo "注册响应: $REGISTER_RESPONSE"

echo "4. 登录测试用户..."
LOGIN_RESPONSE=$(curl -s -X POST $API_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"systemtest@example.com","password":"password123"}' \
  -c $COOKIES_FILE)

echo "登录响应: $LOGIN_RESPONSE"

echo "5. 创建房间..."
CREATE_RESPONSE=$(curl -s -X POST $API_URL/api/rooms \
  -H "Content-Type: application/json" \
  -d '{}' \
  -b $COOKIES_FILE)

echo "创建房间响应: $CREATE_RESPONSE"

# 提取房间ID
ROOM_ID=$(echo $CREATE_RESPONSE | grep -o '"roomId":"[^"]*"' | cut -d'"' -f4)
echo "房间ID: $ROOM_ID"

if [ -z "$ROOM_ID" ]; then
  echo "❌ 无法获取房间ID"
  exit 1
fi

echo "6. 检查房间列表..."
ROOMS_RESPONSE=$(curl -s -X GET $API_URL/api/rooms -b $COOKIES_FILE)
echo "房间列表: $ROOMS_RESPONSE"

echo "7. 离开房间..."
LEAVE_RESPONSE=$(curl -s -X POST $API_URL/api/rooms/$ROOM_ID/leave \
  -H "Content-Type: application/json" \
  -d '{}' \
  -b $COOKIES_FILE)

echo "离开房间响应: $LEAVE_RESPONSE"

echo "8. 验证房间清理..."
ROOMS_AFTER=$(curl -s -X GET $API_URL/api/rooms -b $COOKIES_FILE)
echo "清理后房间列表: $ROOMS_AFTER"

# 检查房间是否被删除
if echo "$ROOMS_AFTER" | grep -q "$ROOM_ID"; then
  echo "❌ 房间 $ROOM_ID 仍然存在，清理失败！"
else
  echo "✅ 房间 $ROOM_ID 已被成功清理！"
fi

echo "9. 测试房间清理API..."
CLEANUP_RESPONSE=$(curl -s -X POST $API_URL/api/rooms/cleanup \
  -H "Content-Type: application/json" \
  -d '{}' \
  -b $COOKIES_FILE)

echo "清理API响应: $CLEANUP_RESPONSE"

# 清理
rm -f $COOKIES_FILE

echo "✅ 系统测试完成！"
echo "=================="
echo "🎉 前端: http://localhost:3001"
echo "🎉 后端: http://localhost:3000"
echo "🎉 API文档: http://localhost:3000/api/docs"

