import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    testTimeout: 30_000,
    hookTimeout: 30_000,
    // E2E boot AppModule thật → không cho MailConsumer ăn message của dev server chạy song song.
    // MEDIACONVERT_* giả: không dùng role và secret thật trong .env (loadEnvFile không ghi đè biến đã có).
    // Spec hoàn tất tải video phải override MediaConvertGateway.
    // TRUST_CLOUDFLARE: test giả IP khách bằng CF-Connecting-IP, không thì mọi lần đăng ký chung một IP và dính 429.
    env: {
      RABBITMQ_CONSUMERS: 'off',
      TRUST_CLOUDFLARE: 'true',
      MEDIACONVERT_ROLE_ARN: 'arn:aws:iam::000000000000:role/e2e',
      MEDIACONVERT_WEBHOOK_SECRET: 'e2e-mediaconvert-secret',
    },
  },
});
