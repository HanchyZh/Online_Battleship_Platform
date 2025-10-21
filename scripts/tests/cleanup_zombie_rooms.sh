#!/bin/bash

echo "🧹 清理僵尸房间"
echo "================"

# 设置变量
API_URL="http://localhost:3000"
COOKIES_FILE="cleanup_cookies.txt"

echo "1. 检查当前房间状态..."
ROOMS_RESPONSE=$(curl -s -X GET $API_URL/api/rooms -b $COOKIES_FILE)
echo "当前房间: $ROOMS_RESPONSE"

echo "2. 手动触发房间清理..."
CLEANUP_RESPONSE=$(curl -s -X POST $API_URL/api/rooms/cleanup \
  -H "Content-Type: application/json" \
  -d '{}' \
  -b $COOKIES_FILE)

echo "清理响应: $CLEANUP_RESPONSE"

echo "3. 等待定期清理任务运行..."
sleep 35

echo "4. 再次检查房间状态..."
ROOMS_AFTER=$(curl -s -X GET $API_URL/api/rooms -b $COOKIES_FILE)
echo "清理后房间: $ROOMS_AFTER"

echo "5. 强制清理所有空房间..."
# 尝试手动清理每个房间
ROOM_IDS=$(echo $ROOMS_RESPONSE | jq -r '.[].id')

for room_id in $ROOM_IDS; do
  echo "尝试清理房间: $room_id"
  
  # 尝试离开房间（如果用户在其中）
  LEAVE_RESPONSE=$(curl -s -X POST $API_URL/api/rooms/$room_id/leave \
    -H "Content-Type: application/json" \
    -d '{}' \
    -b $COOKIES_FILE)
  
  echo "离开房间 $room_id 响应: $LEAVE_RESPONSE"
done

echo "6. 最终检查..."
FINAL_ROOMS=$(curl -s -X GET $API_URL/api/rooms -b $COOKIES_FILE)
echo "最终房间列表: $FINAL_ROOMS"

# 清理
rm -f $COOKIES_FILE

echo "✅ 房间清理完成！"

