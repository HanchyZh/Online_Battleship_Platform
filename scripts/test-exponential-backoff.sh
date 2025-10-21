#!/bin/bash

# 指数退避重连测试脚本
# Test Exponential Backoff Reconnection

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}🧪 指数退避重连测试${NC}"
echo -e "${BLUE}   Exponential Backoff Reconnection Test${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 切换到项目根目录
cd "$(dirname "$0")/.."

echo -e "${YELLOW}📋 测试步骤：${NC}"
echo "1. 验证服务状态"
echo "2. 停止 Redis 服务"
echo "3. 观察 Redis 指数退避重连日志（30秒）"
echo "4. 重启 Redis 服务"
echo "5. 验证重连成功"
echo ""

# 1. 检查服务状态
echo -e "${BLUE}[步骤 1/5]${NC} 检查服务状态..."
cd infra
REDIS_STATUS=$(docker compose ps redis --format json | jq -r '.[0].State' 2>/dev/null || echo "unknown")
echo -e "Redis 状态: ${REDIS_STATUS}"

# 2. 停止 Redis
echo ""
echo -e "${BLUE}[步骤 2/5]${NC} ${RED}停止 Redis 服务...${NC}"
docker compose stop redis
echo -e "${GREEN}✅ Redis 已停止${NC}"

# 3. 观察重连日志
echo ""
echo -e "${BLUE}[步骤 3/5]${NC} 观察 Redis 指数退避重连日志（30秒）..."
echo -e "${YELLOW}预期行为：${NC}"
echo "  • 尝试 1: 延迟 ~2秒   (2^1 * 1000ms)"
echo "  • 尝试 2: 延迟 ~4秒   (2^2 * 1000ms)"
echo "  • 尝试 3: 延迟 ~8秒   (2^3 * 1000ms)"
echo "  • 尝试 4: 延迟 ~16秒  (2^4 * 1000ms)"
echo ""

# 等待并捕获日志
echo -e "${GREEN}正在监听后端日志...${NC}"
sleep 5

# 尝试触发 Redis 操作
echo -e "${YELLOW}触发 Redis 操作...${NC}"
for i in {1..5}; do
  curl -s http://localhost:3000/api/health > /dev/null 2>&1 || true
  sleep 2
done

echo ""
echo -e "${YELLOW}继续观察重连尝试（等待25秒）...${NC}"
sleep 25

# 4. 重启 Redis
echo ""
echo -e "${BLUE}[步骤 4/5]${NC} ${GREEN}重启 Redis 服务...${NC}"
docker compose start redis
sleep 3
echo -e "${GREEN}✅ Redis 已重启${NC}"

# 5. 验证重连
echo ""
echo -e "${BLUE}[步骤 5/5]${NC} 验证重连成功..."
sleep 2

# 测试 API
echo -e "${YELLOW}测试 API 请求...${NC}"
HEALTH_CHECK=$(curl -s http://localhost:3000/api/health)
if [[ $HEALTH_CHECK == *"ok"* ]]; then
  echo -e "${GREEN}✅ API 正常响应: $HEALTH_CHECK${NC}"
else
  echo -e "${RED}❌ API 响应异常${NC}"
fi

# 检查 Redis 连接
echo -e "${YELLOW}检查 Redis 连接...${NC}"
REDIS_PING=$(docker exec bs-redis redis-cli ping 2>/dev/null || echo "FAIL")
if [[ $REDIS_PING == "PONG" ]]; then
  echo -e "${GREEN}✅ Redis 连接正常: $REDIS_PING${NC}"
else
  echo -e "${RED}❌ Redis 连接失败${NC}"
fi

echo ""
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}✅ 指数退避重连测试完成！${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo -e "${YELLOW}📊 查看完整日志：${NC}"
echo "  后端日志: tail -f backend/backend.log | grep -E '(Redis|retry|reconnect)'"
echo ""
echo -e "${YELLOW}💡 验证要点：${NC}"
echo "  1. Redis 错误日志应该出现"
echo "  2. 重连延迟应该呈指数增长（2s → 4s → 8s → 16s → 30s）"
echo "  3. Redis 重启后应该立即重连成功"
echo "  4. 重连成功日志: '✅ Connected to Redis' 或 '🔄 Redis reconnecting'"
echo ""

