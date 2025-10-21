import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log: [
        { level: 'query', emit: 'event' },
        { level: 'error', emit: 'stdout' },
        { level: 'warn', emit: 'stdout' },
      ],
    });
  }

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('✅ Connected to PostgreSQL database');

      // Log slow queries in development
      if (process.env.NODE_ENV === 'development') {
        // @ts-ignore
        this.$on('query', (e: any) => {
          if (e.duration > 100) {
            this.logger.warn(`Slow query (${e.duration}ms): ${e.query}`);
          }
        });
      }
    } catch (error) {
      this.logger.error('⚠️  Failed to connect to PostgreSQL:', error.message);
      this.logger.warn('⚠️  Application will continue but database operations will fail');
      // Don't throw - let app start even if DB connection fails
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('❌ Disconnected from PostgreSQL database');
  }

  /**
   * Clean database (for testing)
   */
  async cleanDatabase() {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Cannot clean database in production');
    }

    const tables = ['Event', 'GameSnapshot', 'Game', 'Room', 'User'];

    for (const table of tables) {
      try {
        await this.$executeRawUnsafe(`TRUNCATE TABLE "${table}" CASCADE;`);
      } catch (error) {
        this.logger.error(`Error truncating ${table}:`, error);
      }
    }
  }
}

