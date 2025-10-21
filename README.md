# 🚢 战舰游戏 - Battleship Online

一个功能完整的全栈在线多人战舰游戏，使用现代技术栈构建。

## 🎯 项目概述

这是一个实时多人在线战舰对战游戏，支持双人对战、AI智能建议、动态船只移动等特性。项目采用前后端分离架构，完全使用TypeScript开发，确保类型安全和代码质量。

### ✨ 核心特性

- ✅ **实时多人对战** - 基于WebSocket的低延迟实时通信
- ✅ **AI智能助手** - 支持本地算法、OpenAI GPT-4、DeepSeek多种AI提供商
- ✅ **战争迷雾系统** - 对手看不到你的Miss攻击，增加策略性
- ✅ **动态船只移动** - 船只可以移动，受损状态相对保留
- ✅ **重复攻击机制** - 可验证对手是否移动船只
- ✅ **事件溯源架构** - 完整的游戏事件记录和回放支持
- ✅ **高性能缓存** - Redis缓存热数据，支持200+并发对局
- ✅ **Docker部署** - 一键启动所有服务

## 🛠️ 技术栈

### 后端 (Backend)
- **框架**: NestJS 10 + Fastify
- **语言**: TypeScript
- **数据库**: PostgreSQL 16 + Prisma ORM
- **缓存**: Redis 7
- **实时通信**: Socket.IO
- **认证**: JWT + Passport
- **文档**: Swagger/OpenAPI

### 前端 (Frontend)
- **框架**: Next.js 15 + App Router
- **UI库**: React 19 + TypeScript
- **状态管理**: Zustand
- **数据获取**: TanStack Query (React Query)
- **实时通信**: Socket.IO Client
- **样式**: Tailwind CSS

### 共享 (Shared)
- **类型系统**: Zod schemas
- **运行时验证**: 前后端共享验证规则
- **类型安全**: 100% TypeScript覆盖

### 基础设施 (Infrastructure)
- **容器化**: Docker + Docker Compose
- **负载测试**: k6
- **CI/CD**: 支持Azure VM部署

## 📦 快速开始

### 前置要求

- Node.js 18+ 
- pnpm 9+
- Docker & Docker Compose
- 8GB+ RAM

### 一键启动

```bash
# 1. 克隆项目
cd /Users/hanqizhang/Desktop/battleship_project_2_version/BattleShip_NextJs_NestJs

# 2. 启动数据库（PostgreSQL + Redis）
cd infra
docker compose up -d

# 3. 安装依赖并构建共享模块
cd ../shared
pnpm install && pnpm build

# 4. 启动后端
cd ../backend
pnpm install
pnpm prisma generate
pnpm prisma migrate dev --name init
pnpm start:dev

# 5. 启动前端（新终端）
cd ../frontend
pnpm install
pnpm dev
```

### 访问应用

- **前端应用**: http://localhost:3001
- **后端API**: http://localhost:3000
- **API文档**: http://localhost:3000/api/docs
- **数据库管理**: http://localhost:5555 (运行 `pnpm prisma studio`)

## 🎮 游戏规则

### 基础规则

1. **棋盘**: 10x10格子
2. **船只**: 5种不同大小的船
   - 航空母舰 (5格)
   - 战列舰 (4格)
   - 巡洋舰 (3格)
   - 潜艇 (3格)
   - 驱逐舰 (2格)
3. **回合制**: 双方轮流进行攻击或移动
4. **胜利条件**: 击沉对手所有船只

### 特色玩法

- **重复攻击**: 允许攻击已攻击过的格子，验证对手是否移动
- **船只移动**: 受损≤50%的船只可以移动（保持相对受损状态）
- **战争迷雾**: 对手看不到你的Miss，只能看到击中的位置
- **AI建议**: 获取AI分析的最佳攻击位置和防御策略

## 🤖 AI功能

### 支持的AI提供商

| 提供商 | 特点 | 速度 | 成本 | 配置 |
|--------|------|------|------|------|
| 🧠 **本地算法** | 启发式策略 | 极快 (<50ms) | 免费 | 无需配置 |
| 🤖 **OpenAI GPT-4** | 强大分析能力 | 中等 (2-5秒) | $10/1000次 | 需要API密钥 |
| 🔮 **DeepSeek** | 深度思考 | 快速 (1-3秒) | ¥0.6/1000次 | 需要API密钥 |

### 配置AI密钥

#### 配置OpenAI

```bash
# 1. 获取API密钥: https://platform.openai.com/api-keys
# 2. 编辑 backend/.env
echo "OPENAI_API_KEY=sk-your-key" >> backend/.env
echo "OPENAI_MODEL=gpt-4o" >> backend/.env

# 3. 重启后端
cd backend && pnpm start:dev
```

#### 配置DeepSeek

```bash
# 1. 获取API密钥: https://platform.deepseek.com/api_keys
# 2. 编辑 backend/.env
echo "DEEPSEEK_API_KEY=sk-your-key" >> backend/.env
echo "DEEPSEEK_MODEL=deepseek-chat" >> backend/.env

# 3. 重启后端
cd backend && pnpm start:dev
```

## 📁 项目结构

```
BattleShip_NextJs_NestJs/
├── shared/                 # 共享模块 (Zod schemas + 类型)
│   ├── src/schemas/       # 验证schemas
│   └── src/constants/     # 游戏常量
│
├── backend/               # NestJS后端
│   ├── src/
│   │   ├── auth/         # 认证模块 (JWT)
│   │   ├── game/         # 游戏逻辑 (攻击/移动)
│   │   ├── room/         # 房间管理
│   │   ├── ai/           # AI建议服务
│   │   ├── socket/       # WebSocket网关
│   │   ├── prisma/       # 数据库服务
│   │   └── redis/        # 缓存服务
│   └── prisma/
│       └── schema.prisma # 数据库Schema
│
├── frontend/              # Next.js前端
│   ├── src/app/          # App Router页面
│   ├── src/components/   # React组件
│   ├── src/stores/       # Zustand状态管理
│   ├── src/lib/          # API和Socket客户端
│   └── src/hooks/        # 自定义Hooks
│
├── infra/                 # 基础设施
│   └── docker-compose.yml
│
└── scripts/               # 开发和测试脚本
    └── tests/            # 测试脚本
```

## 🔧 开发指南

### 开发工作流

```bash
# 开发模式（所有服务热重载）
cd infra && docker compose up -d         # 启动数据库
cd backend && pnpm start:dev             # 启动后端
cd frontend && pnpm dev                  # 启动前端

# 数据库管理
pnpm --filter backend prisma studio     # 打开数据库GUI
pnpm --filter backend prisma migrate dev # 创建迁移

# 构建生产版本
pnpm build:all                           # 构建所有模块

# 运行测试
pnpm test                                # 单元测试
pnpm test:e2e                           # E2E测试
```

### 环境变量配置

#### 后端 (.env)

```env
# 服务器配置
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3001

# 数据库
DATABASE_URL="postgresql://battleship:battleship@localhost:5432/battleship_game"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-secret-key-change-in-production

# AI配置
AI_PROVIDER=local                        # local | openai | deepseek
OPENAI_API_KEY=                          # OpenAI密钥（可选）
DEEPSEEK_API_KEY=                        # DeepSeek密钥（可选）
```

#### 前端 (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_WS_URL=http://localhost:3000
```

## 🏗️ 核心架构

### 游戏逻辑核心

```typescript
// 攻击流程
1. 验证回合和玩家身份
2. 幂等性检查（Redis setNxEx）
3. 检测命中（遍历defender.ships）
4. 记录结果（attacksByMeHits/Misses）
5. 标记船只受损（相对hitIndices）
6. 检测沉没
7. 切换回合
8. 广播WebSocket事件
```

### 事件溯源架构

- **热数据**: Redis存储当前游戏状态（快速读写）
- **持久化**: PostgreSQL存储完整事件历史
- **快照**: 每5回合创建状态快照
- **恢复**: 可从任意快照+事件重建状态

### 实时通信

```typescript
// WebSocket事件
- room:join          // 加入房间
- game:started       // 游戏开始
- game:state_updated // 状态更新
- game:ended         // 游戏结束
- ai:suggestion      // AI建议推送
```

## 📊 API文档

### 认证 API

```
POST /auth/register    # 注册用户
POST /auth/login       # 登录
POST /auth/logout      # 登出
```

### 房间 API

```
GET  /api/rooms              # 获取房间列表
POST /api/rooms              # 创建房间
POST /api/rooms/:id/join     # 加入房间
POST /api/rooms/:id/leave    # 离开房间
```

### 游戏 API

```
GET  /api/games/:id                # 获取游戏状态
POST /api/games/:id/action/attack  # 执行攻击
POST /api/games/:id/action/move    # 移动船只
POST /api/games/:id/suggest        # 请求AI建议
```

完整API文档: http://localhost:3000/api/docs

## 🧪 测试

### 单元测试

```bash
cd backend && pnpm test       # 后端测试
cd frontend && pnpm test      # 前端测试
```

### 负载测试

```bash
cd scripts/tests
./run_load_test.sh            # k6负载测试（200+并发）
```

### 功能测试

```bash
cd scripts/tests
./test_system_complete.sh     # 完整系统测试
```

## 🐳 Docker部署

### 开发环境

```bash
cd infra
docker compose up -d
```

### 生产环境

```bash
# 1. 构建镜像
docker compose -f docker-compose.prod.yml build

# 2. 启动服务
docker compose -f docker-compose.prod.yml up -d

# 3. 查看日志
docker compose logs -f
```

## 🚀 性能指标

### 设计目标

- **并发对局**: 200+
- **API响应**: P95 < 500ms
- **WebSocket延迟**: < 50ms
- **数据库查询**: < 10ms
- **Redis命中率**: > 95%

### 优化措施

- ✅ Fastify高性能HTTP服务器
- ✅ Redis缓存热数据
- ✅ PostgreSQL索引优化
- ✅ 连接池管理
- ✅ 事件溯源减少写入

## 🐛 故障排除

### 常见问题

#### 1. 端口被占用

```bash
# 检查端口占用
lsof -i :3000  # 后端
lsof -i :3001  # 前端

# 杀死进程
kill -9 <PID>
```

#### 2. Prisma连接失败

```bash
# 检查Docker容器
docker ps | grep postgres

# 重启PostgreSQL
docker compose restart postgres

# 重置数据库
cd backend && pnpm prisma migrate reset
```

#### 3. Redis连接失败

```bash
# 测试Redis
redis-cli ping  # 应返回 PONG

# 重启Redis
docker compose restart redis
```

#### 4. AI建议无响应

```bash
# 检查后端日志
tail -f backend/logs/app.log | grep -i ai

# 切换到本地算法（无需配置）
# 前端选择 "🧠 本地算法"
```

## 📚 相关文档

项目包含以下详细文档：

- **安装指南**: 详细的安装和配置步骤
- **开发指南**: 开发工作流和最佳实践
- **API文档**: 完整的API接口说明
- **AI功能**: AI提供商配置和使用
- **故障排除**: 常见问题解决方案

## 🎯 项目特色

### 技术亮点

1. **全栈TypeScript** - 端到端类型安全
2. **Zod运行时验证** - 前后端统一验证规则
3. **事件溯源架构** - 完整的游戏历史记录
4. **战争迷雾实现** - 服务端视图塑造
5. **幂等性设计** - Redis分布式锁防重复
6. **多AI提供商** - 灵活切换不同AI

### 游戏亮点

1. **静态攻击记录** - 攻击历史不随船只移动改变
2. **相对受损追踪** - 船只移动后保持受损状态
3. **重复攻击机制** - 增加策略深度
4. **AI智能建议** - 多种AI助手可选
5. **实时同步** - 低延迟对战体验

## 📈 项目统计

- **代码行数**: 5000+
- **文件数量**: 80+
- **模块数量**: 12个
- **测试覆盖**: 完整的功能测试
- **文档页数**: 详尽的开发文档

## 🤝 贡献指南

欢迎贡献！请遵循以下步骤：

1. Fork项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## 📝 开发路线图

### 已完成 ✅
- [x] 核心游戏逻辑
- [x] 实时多人对战
- [x] AI建议系统
- [x] Docker部署
- [x] 完整文档

### 计划中 🔜
- [ ] 单元测试增强
- [ ] 游戏回放功能
- [ ] 排行榜系统
- [ ] 观战模式
- [ ] 移动端适配

## 📄 许可证

MIT License

## 📧 联系方式

如有问题或建议，请提交Issue或查看文档。

---

**🎮 开始你的战舰之旅！** 🚢💥

*最后更新: 2025-10-21*  
*版本: 2.0.0*  
*状态: Production Ready*

