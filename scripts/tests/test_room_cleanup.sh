#!/bin/bash

echo "🧪 测试房间清理功能"
echo "===================="

# 设置变量
API_URL="http://localhost:3000/api"
COOKIES_FILE="test_cookies.txt"

# 清理之前的cookies
rm -f $COOKIES_FILE

echo "1. 注册测试用户..."
REGISTER_RESPONSE=$(curl -s -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' \
  -c $COOKIES_FILE)

echo "注册响应: $REGISTER_RESPONSE"

echo "2. 登录测试用户..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' \
  -c $COOKIES_FILE)

echo "登录响应: $LOGIN_RESPONSE"

echo "3. 创建房间..."
CREATE_RESPONSE=$(curl -s -X POST http://localhost:3000/api/rooms \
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

echo "4. 检查房间列表..."
ROOMS_RESPONSE=$(curl -s -X GET http://localhost:3000/api/rooms -b $COOKIES_FILE)
echo "房间列表: $ROOMS_RESPONSE"

echo "5. 离开房间..."
LEAVE_RESPONSE=$(curl -s -X POST http://localhost:3000/api/rooms/$ROOM_ID/leave \
  -H "Content-Type: application/json" \
  -d '{}' \
  -b $COOKIES_FILE)

echo "离开房间响应: $LEAVE_RESPONSE"

echo "6. 等待5秒后检查房间是否被清理..."
sleep 5

ROOMS_AFTER_LEAVE=$(curl -s -X GET http://localhost:3000/api/rooms -b $COOKIES_FILE)
echo "离开后的房间列表: $ROOMS_AFTER_LEAVE"

echo "7. 手动触发房间清理..."
CLEANUP_RESPONSE=$(curl -s -X POST http://localhost:3000/api/rooms/cleanup \
  -H "Content-Type: application/json" \
  -d '{}' \
  -b $COOKIES_FILE)

echo "清理响应: $CLEANUP_RESPONSE"

echo "8. 最终检查房间列表..."
FINAL_ROOMS=$(curl -s -X GET http://localhost:3000/api/rooms -b $COOKIES_FILE)
echo "最终房间列表: $FINAL_ROOMS"

# 清理
rm -f $COOKIES_FILE

echo "✅ 测试完成！"
