import { HttpException, HttpStatus } from '@nestjs/common';
import { Cache } from 'cache-manager';

export const RATE_LIMIT_CACHE_PREFIX = 'ratelimit:';

/**
 * 基于缓存的计数限流，超出阈值返回 429。
 * 注意：缓存需为共享存储（如 Redis）才能跨实例生效。
 */
export async function consumeRateLimit(
  cacheManager: Cache,
  scope: string,
  identifier: string,
  limit: number,
  windowMs: number,
): Promise<void> {
  if (!identifier) return;
  const key = RATE_LIMIT_CACHE_PREFIX + `${scope}:${identifier}`;
  const current = Number((await cacheManager.get<number>(key)) ?? 0);
  if (current >= limit) {
    throw new HttpException(
      '操作过于频繁，请稍后再试',
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
  await cacheManager.set(key, current + 1, windowMs);
}
