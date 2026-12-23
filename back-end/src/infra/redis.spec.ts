import { betterAuth } from 'better-auth';
import { memoryAdapter } from 'better-auth/adapters/memory';
import { admin } from 'better-auth/plugins';
import type { Redis } from 'ioredis';
import { rateLimit, redisStorage } from './redis.js';

function fakeRedis() {
  const data = new Map<string, string>();
  const state = { down: false };
  const reply = async <T>(fn: () => T) => {
    if (state.down) throw new Error('Command timed out');
    return fn();
  };
  const redis = {
    get: (key: string) => reply(() => data.get(key) ?? null),
    set: (key: string, value: string) => reply(() => data.set(key, value)),
    del: (key: string) => reply(() => data.delete(key)),
    multi: () => {
      const tx = { set: () => tx, incr: () => tx, exec: () => reply(() => [[null, 'OK'], [null, 1]]) };
      return tx;
    },
  } as unknown as Redis;
  return { redis, state };
}

describe('Redis ngừng hoạt động', () => {
  async function setup() {
    const { redis, state } = fakeRedis();
    const db: Record<string, Record<string, unknown>[]> = { user: [], session: [], account: [], verification: [] };
    const auth = betterAuth({
      baseURL: 'http://localhost:4000',
      secret: 'x'.repeat(40),
      logger: { disabled: true },
      database: memoryAdapter(db),
      secondaryStorage: redisStorage(redis),
      session: { storeSessionInDatabase: true },
      emailAndPassword: { enabled: true },
      plugins: [admin()],
    });
    const signUp = async (name: string) => {
      const { headers, response } = await auth.api.signUpEmail({
        body: { name, email: `${name}@x.test`, password: 'password123' },
        returnHeaders: true,
      });
      const cookie = headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
      return { id: response.user.id, headers: new Headers({ cookie }) };
    };
    const boss = await signUp('boss');
    const member = await signUp('member');
    db.user.find((u) => u.id === boss.id)!.role = 'admin';
    return { auth, state, boss, member };
  }

  it('vẫn đọc được phiên từ DB', async () => {
    const { auth, state, member } = await setup();
    state.down = true;
    const session = await auth.api.getSession({ headers: member.headers });
    expect(session?.user.id).toBe(member.id);
  });

  it('khoá tài khoản và thu hồi phiên phải báo lỗi, không báo thành công giả', async () => {
    const { auth, state, boss, member } = await setup();
    // Phiên của admin đọc lại từ DB để có role mới.
    state.down = true;
    const body = { userId: member.id };
    await expect(auth.api.banUser({ body, headers: boss.headers })).rejects.toThrow('Command timed out');
    await expect(auth.api.revokeUserSessions({ body, headers: boss.headers })).rejects.toThrow('Command timed out');
  });

  it('rateLimit cho qua', async () => {
    const { redis, state } = fakeRedis();
    state.down = true;
    expect(await rateLimit(redis, 'rl:x', 0, 60)).toBe(true);
    state.down = false;
    expect(await rateLimit(redis, 'rl:x', 0, 60)).toBe(false);
  });
});
