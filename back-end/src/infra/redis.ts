import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import type { SecondaryStorage } from 'better-auth';
import { Redis } from 'ioredis';
import { requireEnv } from '../env.js';

const logger = new Logger('Redis');

@Injectable()
export class RedisService extends Redis implements OnModuleDestroy {
  constructor() {
    // Mặc định ioredis giữ lệnh trong hàng đợi và thử lại 20 lần: mất Redis là request treo 10–40 giây,
    // lệnh đã báo lỗi vẫn có thể chạy khi nối lại.
    super(requireEnv('REDIS_URL'), { commandTimeout: 1000, enableOfflineQueue: false });
  }

  async onModuleDestroy() {
    // Đang mất kết nối thì quit() báo lỗi và ioredis vẫn tiếp tục nối lại.
    await this.quit().catch(() => this.disconnect());
  }
}

// Cửa sổ cố định: TTL chỉ đặt lúc tạo key (NX); INCR không gia hạn. MULTI đảm bảo nguyên tử.
async function incrWindow(redis: Redis, key: string, ttl: number) {
  const result = await redis.multi().set(key, 0, 'EX', ttl, 'NX').incr(key).exec();
  const [err, count] = result?.[1] ?? [new Error('Redis MULTI bị huỷ')];
  if (err) throw err;
  return count as number;
}

// Redis lỗi thì cho qua: tạm mất giới hạn nhẹ hơn là chặn cả tính năng.
export async function rateLimit(redis: Redis, key: string, limit: number, windowSec: number) {
  try {
    return (await incrWindow(redis, key, windowSec)) <= limit;
  } catch (e) {
    logger.warn(`Bỏ qua giới hạn tần suất: ${(e as Error).message}`);
    return true;
  }
}

// amount âm = hoàn lại. TTL chỉ đặt lúc tạo key.
export async function incrBy(redis: Redis, key: string, amount: number, ttlSec: number) {
  const result = await redis.multi().set(key, 0, 'EX', ttlSec, 'NX').incrby(key, amount).exec();
  const [err, count] = result?.[1] ?? [new Error('Redis MULTI bị huỷ')];
  if (err) throw err;
  return count as number;
}

// Token phiên của Better Auth; các key khác đều có tiền tố (active-sessions-, revoked-sessions-before-, verification:).
const SESSION_TOKEN = /^[A-Za-z0-9]{32}$/;

export function redisStorage(redis: Redis): SecondaryStorage {
  return {
    get: async (key) => {
      try {
        return await redis.get(key);
      } catch (e) {
        // Trả null để Better Auth đọc phiên từ DB. Key khác phải báo lỗi: nuốt lỗi thì thu hồi phiên
        // xoá được DB, sót bản trong Redis mà vẫn báo thành công.
        if (!SESSION_TOKEN.test(key)) throw e;
        logger.warn(`Đọc phiên từ DB vì Redis lỗi: ${(e as Error).message}`);
        return null;
      }
    },
    getAndDelete: (key) => redis.getdel(key),
    // Better Auth yêu cầu cửa sổ cố định: tăng bộ đếm không được gia hạn TTL.
    increment: (key, ttl) => incrWindow(redis, key, ttl),
    set: async (key, value, ttl) => {
      if (ttl) await redis.set(key, value, 'EX', ttl);
      else await redis.set(key, value);
    },
    delete: async (key) => {
      await redis.del(key);
    },
  };
}
