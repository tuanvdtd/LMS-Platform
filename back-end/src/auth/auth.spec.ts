import { APIError } from 'better-auth/api';
import { afterEach, vi } from 'vitest';
import { createAuth, isServerError } from './auth.js';

describe('Turnstile', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  function authWithCaptcha() {
    vi.stubEnv('FE_URL', 'https://learn.aolumi.tech');
    vi.stubEnv('BETTER_AUTH_URL', 'https://api.aolumi.tech');
    vi.stubEnv('BETTER_AUTH_SECRET', 'test-only-493827-dummy-key-ABCDEF-123456');
    vi.stubEnv('TURNSTILE_SECRET_KEY', 'test-only');
    // Requests must stop before the account, email and session handlers.
    const pipeline = {
      set: vi.fn().mockReturnThis(),
      incr: vi.fn().mockReturnThis(),
      exec: vi.fn().mockResolvedValue([[null, 'OK'], [null, 1]]),
    };
    return createAuth({} as never, { multi: () => pipeline } as never, {} as never);
  }

  it.each(['sign-in/email', 'sign-up/email', 'request-password-reset'])(
    'requires a token on %s',
    async (path) => {
      const auth = authWithCaptcha();
      const result = await auth.handler(new Request('https://api.aolumi.tech/api/auth/' + path, { method: 'POST' }));
      expect(result.status).toBe(400);
      expect(await result.json()).toMatchObject({ code: 'MISSING_RESPONSE' });
    },
  );

  it('rejects a successful challenge from a different host', async () => {
    const auth = authWithCaptcha();
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ success: true, hostname: 'other.example' })));
    const result = await auth.handler(new Request('https://api.aolumi.tech/api/auth/sign-in/email', {
      method: 'POST',
      headers: { 'x-captcha-response': 'test-token' },
    }));
    expect(result.status).toBe(403);
    expect(await result.json()).toMatchObject({ code: 'VERIFICATION_FAILED' });
  });
});

describe('isServerError', () => {
  it('lỗi không phải APIError → gửi Sentry', () => {
    expect(isServerError(new Error('db down'))).toBe(true);
  });
  it('APIError 500 → gửi Sentry', () => {
    expect(isServerError(new APIError('INTERNAL_SERVER_ERROR'))).toBe(true);
  });
  it('APIError 4xx (sai mật khẩu, chưa xác minh) → bỏ qua', () => {
    expect(isServerError(new APIError('BAD_REQUEST'))).toBe(false);
    expect(isServerError(new APIError('UNAUTHORIZED'))).toBe(false);
    expect(isServerError(new APIError('FORBIDDEN'))).toBe(false);
  });
});
