#!/bin/bash

echo "🗑️ 直接清理数据库中的僵尸房间"
echo "================================"

# 连接到PostgreSQL并清理房间
PGPASSWORD=battleship psql -h localhost -U battleship -d battleship_game -c "
DELETE FROM \"Room\" WHERE id IN (
  'd243f547-e3e5-4f01-8d89-9a2c597496d2',
  'b04b8e4e-09c8-4cee-ac1d-14f257601940'
);
"

echo "✅ 房间清理完成！"

# 验证清理结果
echo "验证清理结果..."
curl -X GET http://localhost:3000/api/rooms -b cleanup_cookies.txt | jq .

