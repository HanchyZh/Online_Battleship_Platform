import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis;
  private pubClient: Redis;
  private subClient: Redis;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    const redisConfig = {
      host: this.configService.get('redis.host'),
      port: this.configService.get('redis.port'),
      password: this.configService.get('redis.password'),
      db: this.configService.get('redis.db'),
      retryStrategy: (times: number) => {
        // Exponential backoff: 2^n * 1000ms, max 30 seconds
        const exponentialDelay = Math.pow(2, times) * 1000;
        const delay = Math.min(exponentialDelay, 30000);
        this.logger.debug(`Redis retry attempt ${times}, delay: ${delay}ms`);
        return delay;
      },
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      connectTimeout: 10000,
    };

    // Main client
    this.client = new Redis(redisConfig);
    
    // Pub/Sub clients (for Socket.IO room broadcasts)
    this.pubClient = new Redis(redisConfig);
    this.subClient = new Redis(redisConfig);

    this.client.on('connect', () => {
      this.logger.log('✅ Connected to Redis');
    });

    this.client.on('reconnecting', (delay: number) => {
      this.logger.warn(`🔄 Redis reconnecting in ${delay}ms...`);
    });

    this.client.on('error', (err) => {
      this.logger.error('❌ Redis error:', err.message);
    });

    await this.client.ping();
  }

  async onModuleDestroy() {
    await this.client.quit();
    await this.pubClient.quit();
    await this.subClient.quit();
    this.logger.log('❌ Disconnected from Redis');
  }

  getClient(): Redis {
    return this.client;
  }

  getPubClient(): Redis {
    return this.pubClient;
  }

  getSubClient(): Redis {
    return this.subClient;
  }

  /**
   * Get value from Redis
   */
  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  /**
   * Set value in Redis
   */
  async set(key: string, value: string, ttl?: number): Promise<'OK'> {
    if (ttl) {
      return this.client.setex(key, ttl, value);
    }
    return this.client.set(key, value);
  }

  /**
   * Delete key from Redis
   */
  async del(key: string): Promise<number> {
    return this.client.del(key);
  }

  /**
   * Check if key exists
   */
  async exists(key: string): Promise<number> {
    return this.client.exists(key);
  }

  /**
   * Set if not exists (for idempotency)
   */
  async setnx(key: string, value: string): Promise<number> {
    return this.client.setnx(key, value);
  }

  /**
   * Set with expiration if not exists
   */
  async setNxEx(key: string, value: string, ttl: number): Promise<string | null> {
    return this.client.set(key, value, 'EX', ttl, 'NX');
  }

  /**
   * Increment counter
   */
  async incr(key: string): Promise<number> {
    return this.client.incr(key);
  }

  /**
   * Set expiration on key
   */
  async expire(key: string, seconds: number): Promise<number> {
    return this.client.expire(key, seconds);
  }

  /**
   * Get JSON value
   */
  async getJson<T>(key: string): Promise<T | null> {
    const value = await this.client.get(key);
    return value ? JSON.parse(value) : null;
  }

  /**
   * Set JSON value
   */
  async setJson<T>(key: string, value: T, ttl?: number): Promise<'OK'> {
    const jsonString = JSON.stringify(value);
    return this.set(key, jsonString, ttl);
  }

  /**
   * Publish message to channel
   */
  async publish(channel: string, message: string): Promise<number> {
    return this.pubClient.publish(channel, message);
  }

  /**
   * Subscribe to channel
   */
  async subscribe(channel: string, callback: (message: string) => void): Promise<void> {
    await this.subClient.subscribe(channel);
    this.subClient.on('message', (ch, msg) => {
      if (ch === channel) {
        callback(msg);
      }
    });
  }

  /**
   * Unsubscribe from channel
   */
  async unsubscribe(channel: string): Promise<void> {
    await this.subClient.unsubscribe(channel);
  }

  /**
   * Rate limiting check
   */
  async checkRateLimit(
    key: string,
    limit: number,
    window: number,
  ): Promise<{ allowed: boolean; remaining: number }> {
    const current = await this.incr(key);
    
    if (current === 1) {
      await this.expire(key, window);
    }

    return {
      allowed: current <= limit,
      remaining: Math.max(0, limit - current),
    };
  }
}


