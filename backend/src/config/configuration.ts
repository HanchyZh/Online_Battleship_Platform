export default () => ({
  // Server
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  // Database
  database: {
    url: process.env.DATABASE_URL,
  },

  // Redis
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
    db: parseInt(process.env.REDIS_DB || '0', 10),
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key',
    expiresIn: parseInt(process.env.JWT_EXPIRATION || '86400', 10), // 24 hours
  },

  // AI Providers
  ai: {
    provider: process.env.AI_PROVIDER || 'local',
    openai: {
      apiKey: process.env.OPENAI_API_KEY || '',
      baseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
      model: process.env.OPENAI_MODEL || 'gpt-4o',
      timeout: parseInt(process.env.OPENAI_TIMEOUT || '45000', 10),
      maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '1500', 10),
    },
    deepseek: {
      apiKey: process.env.DEEPSEEK_API_KEY || '',
      baseUrl: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
      model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
      timeout: parseInt(process.env.DEEPSEEK_TIMEOUT || '30000', 10),
      maxTokens: parseInt(process.env.DEEPSEEK_MAX_TOKENS || '2000', 10),
    },
  },

  // Game settings
  game: {
    turnTimeoutSec: parseInt(process.env.TURN_TIMEOUT_SEC || '30', 10),
    roomEmptyTtlSec: parseInt(process.env.ROOM_EMPTY_TTL_SEC || '60', 10),
    reconnectGraceSec: parseInt(process.env.RECONNECT_GRACE_SEC || '60', 10),
    snapshotInterval: parseInt(process.env.SNAPSHOT_INTERVAL || '5', 10),
  },

  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
  },
});

