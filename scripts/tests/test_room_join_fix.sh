#!/bin/bash

# 测试房间加入修复
echo "=== 测试房间加入修复 ==="

# 1. 登录用户A
echo "1. 登录用户A..."
USER_A_RESPONSE=$(curl -s -X POST "http://localhost:3000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass"}' \
  -c cookies_a.txt)

echo "用户A登录响应: $USER_A_RESPONSE"

# 2. 注册用户B
echo "2. 注册用户B..."
USER_B_RESPONSE=$(curl -s -X POST "http://localhost:3000/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser2","password":"testpass2","email":"test2@example.com"}' \
  -c cookies_b.txt)

echo "用户B注册响应: $USER_B_RESPONSE"

# 3. 用户A创建房间
echo "3. 用户A创建房间..."
ROOM_RESPONSE=$(curl -s -X POST "http://localhost:3000/api/rooms" \
  -H "Content-Type: application/json" \
  -d '{}' \
  -b cookies_a.txt)

echo "房间创建响应: $ROOM_RESPONSE"
ROOM_ID=$(echo $ROOM_RESPONSE | jq -r '.id')
echo "房间ID: $ROOM_ID"

# 4. 检查房间状态
echo "4. 检查房间状态..."
ROOMS_RESPONSE=$(curl -s "http://localhost:3000/api/rooms" -b cookies_a.txt)
echo "房间列表: $ROOMS_RESPONSE"

# 5. 用户A尝试加入自己的房间（应该显示已在房间中）
echo "5. 用户A尝试加入自己的房间..."
JOIN_RESPONSE=$(curl -s -X POST "http://localhost:3000/api/rooms/$ROOM_ID/join" \
  -H "Content-Type: application/json" \
  -d '{}' \
  -b cookies_a.txt)

echo "用户A加入房间响应: $JOIN_RESPONSE"

# 6. 用户B加入房间
echo "6. 用户B加入房间..."
JOIN_B_RESPONSE=$(curl -s -X POST "http://localhost:3000/api/rooms/$ROOM_ID/join" \
  -H "Content-Type: application/json" \
  -d '{}' \
  -b cookies_b.txt)

echo "用户B加入房间响应: $JOIN_B_RESPONSE"

# 7. 检查最终房间状态
echo "7. 检查最终房间状态..."
FINAL_ROOMS=$(curl -s "http://localhost:3000/api/rooms" -b cookies_a.txt)
echo "最终房间列表: $FINAL_ROOMS"

# 清理
rm -f cookies_a.txt cookies_b.txt

echo "=== 测试完成 ==="
