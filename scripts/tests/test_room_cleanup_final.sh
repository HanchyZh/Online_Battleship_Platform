#!/bin/bash

echo "🧪 完整测试房间清理功能"
echo "========================"

# 设置变量
COOKIES_FILE="test_cookies.txt"

# 清理之前的cookies
rm -f $COOKIES_FILE

echo "1. 登录测试用户..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' \
  -c $COOKIES_FILE)

echo "登录响应: $LOGIN_RESPONSE"

echo "2. 创建新房间..."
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

echo "3. 检查房间列表（创建后）..."
ROOMS_BEFORE=$(curl -s -X GET http://localhost:3000/api/rooms -b $COOKIES_FILE)
echo "创建后的房间列表: $ROOMS_BEFORE"

echo "4. 离开房间..."
LEAVE_RESPONSE=$(curl -s -X POST http://localhost:3000/api/rooms/$ROOM_ID/leave \
  -H "Content-Type: application/json" \
  -d '{}' \
  -b $COOKIES_FILE)

echo "离开房间响应: $LEAVE_RESPONSE"

echo "5. 检查房间列表（离开后）..."
ROOMS_AFTER=$(curl -s -X GET http://localhost:3000/api/rooms -b $COOKIES_FILE)
echo "离开后的房间列表: $ROOMS_AFTER"

# 检查房间是否被删除
if echo "$ROOMS_AFTER" | grep -q "$ROOM_ID"; then
  echo "❌ 房间 $ROOM_ID 仍然存在，清理失败！"
else
  echo "✅ 房间 $ROOM_ID 已被成功清理！"
fi

echo "6. 测试定期清理功能..."
echo "等待35秒让定期清理任务运行..."
sleep 35

ROOMS_FINAL=$(curl -s -X GET http://localhost:3000/api/rooms -b $COOKIES_FILE)
echo "定期清理后的房间列表: $ROOMS_FINAL"

# 清理
rm -f $COOKIES_FILE

echo "✅ 测试完成！"

