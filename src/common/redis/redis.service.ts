import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly client: Redis;

  constructor() {
    this.client = new Redis({
      host: process.env.REDIS_HOST || 'redis',
      port: Number(process.env.REDIS_PORT || 6379),
      password: process.env.REDIS_PASSWORD || undefined,
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    });
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      if (this.client.status !== 'ready') {
        await this.client.connect();
      }
      const raw = await this.client.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch (error) {
      this.logger.warn(`Redis GET failed for key "${key}"`);
      return null;
    }
  }

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    try {
      if (this.client.status !== 'ready') {
        await this.client.connect();
      }
      await this.client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (error) {
      this.logger.warn(`Redis SET failed for key "${key}"`);
    }
  }

  async del(key: string): Promise<void> {
    try {
      if (this.client.status !== 'ready') {
        await this.client.connect();
      }
      await this.client.del(key);
    } catch (error) {
      this.logger.warn(`Redis DEL failed for key "${key}"`);
    }
  }

  async onModuleDestroy(): Promise<void> {
    try {
      await this.client.quit();
    } catch (error) {
      this.logger.warn('Redis quit failed');
    }
  }
}
