#!/bin/bash

# Verification script for BattleShip project structure

echo "🔍 Verifying BattleShip NextJS + NestJS project structure..."
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counter
SUCCESS=0
FAIL=0

check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✅${NC} $1"
        ((SUCCESS++))
    else
        echo -e "${RED}❌${NC} $1"
        ((FAIL++))
    fi
}

check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✅${NC} $1/"
        ((SUCCESS++))
    else
        echo -e "${RED}❌${NC} $1/"
        ((FAIL++))
    fi
}

echo "📁 Checking root files..."
check_file "README.md"
check_file "DEVELOPMENT.md"
check_file "QUICKSTART.md"
check_file "SETUP_GUIDE.md"
check_file "PROJECT_COMPLETE.md"
check_file "pnpm-workspace.yaml"
check_file "package.json"

echo ""
echo "📦 Checking shared module..."
check_file "shared/package.json"
check_file "shared/tsconfig.json"
check_file "shared/src/index.ts"
check_file "shared/src/schemas/coord.schema.ts"
check_file "shared/src/schemas/game.schema.ts"
check_file "shared/src/constants/game.constants.ts"

echo ""
echo "🔧 Checking backend..."
check_file "backend/package.json"
check_file "backend/tsconfig.json"
check_file "backend/src/main.ts"
check_file "backend/src/app.module.ts"
check_file "backend/prisma/schema.prisma"
check_file "backend/Dockerfile"

echo ""
echo "🔐 Checking auth module..."
check_file "backend/src/auth/auth.module.ts"
check_file "backend/src/auth/auth.service.ts"
check_file "backend/src/auth/auth.controller.ts"
check_file "backend/src/auth/jwt.strategy.ts"

echo ""
echo "🎮 Checking game module..."
check_file "backend/src/game/game.module.ts"
check_file "backend/src/game/game.service.ts"
check_file "backend/src/game/ship-placement.service.ts"
check_file "backend/src/game/view-shaping.service.ts"

echo ""
echo "🏠 Checking room module..."
check_file "backend/src/room/room.module.ts"
check_file "backend/src/room/room.service.ts"
check_file "backend/src/room/room.controller.ts"

echo ""
echo "🔌 Checking socket module..."
check_file "backend/src/socket/socket.module.ts"
check_file "backend/src/socket/socket.gateway.ts"

echo ""
echo "🤖 Checking AI module..."
check_file "backend/src/ai/ai.module.ts"
check_file "backend/src/ai/ai.service.ts"
check_file "backend/src/ai/ai.controller.ts"

echo ""
echo "🎨 Checking frontend..."
check_file "frontend/package.json"
check_file "frontend/next.config.js"
check_file "frontend/src/app/layout.tsx"
check_file "frontend/src/app/(auth)/login/page.tsx"
check_file "frontend/src/app/(game)/rooms/page.tsx"
check_file "frontend/src/app/(game)/game/[gameId]/page.tsx"

echo ""
echo "🗄️ Checking stores..."
check_file "frontend/src/stores/auth.store.ts"
check_file "frontend/src/stores/game.store.ts"
check_file "frontend/src/stores/connection.store.ts"

echo ""
echo "🔧 Checking components..."
check_file "frontend/src/components/board/MyBoard.tsx"
check_file "frontend/src/components/board/OpponentBoard.tsx"
check_file "frontend/src/components/ai/AiSuggestionPanel.tsx"

echo ""
echo "🐳 Checking infrastructure..."
check_file "infra/docker-compose.yml"
check_file "infra/docker-compose.prod.yml"
check_file "infra/k6/load-test.js"

echo ""
echo "=================================================="
echo -e "${GREEN}✅ Passed: $SUCCESS${NC}"
echo -e "${RED}❌ Failed: $FAIL${NC}"
echo "=================================================="

if [ $FAIL -eq 0 ]; then
    echo -e "${GREEN}🎉 All files present! Project is complete!${NC}"
    exit 0
else
    echo -e "${RED}⚠️  Some files are missing. Please check above.${NC}"
    exit 1
fi


