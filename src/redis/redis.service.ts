import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';

import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private isShuttingDown = false;

  private client: RedisClientType;

  constructor() {
    this.client = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      socket: {
        reconnectStrategy: (retries) => Math.min(100 * (retries + 1), 3000),
      },
    });

    this.client.on('error', (err) => {
      this.logger.error(`Redis client error: ${err.message}`);
    });
  }

  onModuleInit(): void {
    void this.client
      .connect()
      .then(() => this.logger.log('Redis client connected'))
      .catch((error: unknown) => {
        if (!this.isShuttingDown) {
          const message =
            error instanceof Error ? error.message : String(error);
          this.logger.error(`Redis connection failed: ${message}`);
        }
      });
  }

  onModuleDestroy(): void {
    this.isShuttingDown = true;
    this.client.destroy();
    this.logger.log('Redis client disconnected');
  }

  getClient(): RedisClientType {
    return this.client;
  }
}