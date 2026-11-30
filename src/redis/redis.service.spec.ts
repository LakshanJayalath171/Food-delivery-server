const redisClient = vi.hoisted(() => ({
  connect: vi.fn(),
  destroy: vi.fn(),
  on: vi.fn(),
}));

vi.mock('redis', () => ({
  createClient: vi.fn(() => redisClient),
}));

import { RedisService } from './redis.service.js';

describe('RedisService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    redisClient.connect.mockImplementation(
      () => new Promise<void>(() => {}),
    );
  });

  it('does not block application startup while Redis is unavailable', () => {
    const service = new RedisService();

    expect(service.onModuleInit()).toBeUndefined();
    expect(redisClient.connect).toHaveBeenCalledOnce();

    service.onModuleDestroy();
    expect(redisClient.destroy).toHaveBeenCalledOnce();
  });
});
