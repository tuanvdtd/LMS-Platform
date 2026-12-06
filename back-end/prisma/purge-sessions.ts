import type { PrismaClient } from '@prisma/client';
import { Redis } from 'ioredis';

// Better Auth giữ bản sao phiên kèm user trong Redis (khoá = token). Xoá user bằng SQL thô không chạm tới bản sao đó,
// nên trình duyệt còn cookie cũ vẫn đăng nhập được bằng user đã mất và mọi API đọc user trả 500. Gọi trước khi xoá user.
export async function purgeSessions(prisma: PrismaClient, usersSql: string) {
  const rows = await prisma.$queryRawUnsafe<{ token: string; userId: string }[]>(
    `SELECT token, "userId" FROM session WHERE "userId" IN (${usersSql})`,
  );
  if (!rows.length || !process.env.REDIS_URL) return;
  const redis = new Redis(process.env.REDIS_URL);
  try {
    await redis.del(...rows.map((r) => r.token), ...new Set(rows.map((r) => `active-sessions-${r.userId}`)));
  } finally {
    redis.disconnect();
  }
}
