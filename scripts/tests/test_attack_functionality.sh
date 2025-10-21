#!/bin/bash

echo "🎯 测试攻击功能"
echo "================"

# 设置变量
API_URL="http://localhost:3000"
COOKIES_FILE="attack_test_cookies.txt"

echo "1. 注册测试用户..."
curl -X POST $API_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"attacktest@example.com","password":"password123"}' \
  -c $COOKIES_FILE

echo -e "\n2. 登录用户..."
curl -X POST $API_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"attacktest@example.com","password":"password123"}' \
  -c $COOKIES_FILE

echo -e "\n3. 创建房间..."
ROOM_RESPONSE=$(curl -s -X POST $API_URL/api/rooms \
  -H "Content-Type: application/json" \
  -d '{}' \
  -b $COOKIES_FILE)

ROOM_ID=$(echo $ROOM_RESPONSE | jq -r '.id')
echo "房间ID: $ROOM_ID"

echo -e "\n4. 加入房间..."
JOIN_RESPONSE=$(curl -s -X POST $API_URL/api/rooms/$ROOM_ID/join \
  -H "Content-Type: application/json" \
  -d '{}' \
  -b $COOKIES_FILE)

GAME_ID=$(echo $JOIN_RESPONSE | jq -r '.gameId')
echo "游戏ID: $GAME_ID"

if [ "$GAME_ID" != "null" ] && [ "$GAME_ID" != "" ]; then
  echo -e "\n5. 获取游戏状态..."
  curl -s -X GET $API_URL/api/games/$GAME_ID -b $COOKIES_FILE | jq .
  
  echo -e "\n6. 测试攻击..."
  ATTACK_RESPONSE=$(curl -s -X POST $API_URL/api/games/$GAME_ID/action/attack \
    -H "Content-Type: application/json" \
    -d '{
      "actionId": "550e8400-e29b-41d4-a716-446655440000",
      "turnNumber": 1,
      "type": "ATTACK",
      "target": {"r": 0, "c": 0}
    }' \
    -b $COOKIES_FILE)
  
  echo "攻击响应: $ATTACK_RESPONSE"
else
  echo "❌ 游戏未开始，无法测试攻击"
fi

# 清理
rm -f $COOKIES_FILE

echo -e "\n✅ 攻击功能测试完成！"

