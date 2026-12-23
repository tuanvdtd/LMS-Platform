import { HttpException } from '@nestjs/common';
import * as Sentry from '@sentry/nestjs';
import type { PrismaClient } from '@prisma/client';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { APIError, isAPIError } from 'better-auth/api';
import { admin, captcha, twoFactor } from 'better-auth/plugins';
import { createAccessControl } from 'better-auth/plugins/access';
import { adminAc, defaultStatements } from 'better-auth/plugins/admin/access';
import type { Redis } from 'ioredis';
import { v7 as uuidv7 } from 'uuid';
import { optionalEnv, requireEnv } from '../env.js';
import { redisStorage } from '../infra/redis.js';
import type { MailService } from '../mail/mail.service.js';

export const AUTH = Symbol('AUTH');

// Better Auth mặc định chỉ biết 'admin' | 'user' → setRole('instructor') sẽ lỗi
// YOU_ARE_NOT_ALLOWED_TO_SET_NON_EXISTENT_VALUE nếu không khai báo ở đây.
const ac = createAccessControl(defaultStatements);
export const roles = {
  student: ac.newRole({}),
  instructor: ac.newRole({}),
  admin: ac.newRole({ ...adminAc.statements }),
  // Không có quyền plugin admin: chỉ duyệt khoá qua API Nest.
  moderator: ac.newRole({}),
};
export type Role = keyof typeof roles;

// Tài khoản nghiệp vụ: không học, không mua, không dạy, không đăng nhập OAuth.
export const STAFF_ROLES: Role[] = ['admin', 'moderator'];
export const isStaff = (role: string | null | undefined) =>
  !!role?.split(',').some((r) => (STAFF_ROLES as string[]).includes(r));

function oauth(prefix: 'GOOGLE' | 'GITHUB') {
  const clientId = optionalEnv(`${prefix}_CLIENT_ID`);
  const clientSecret = optionalEnv(`${prefix}_CLIENT_SECRET`);
  return clientId && clientSecret ? { clientId, clientSecret } : undefined;
}

// Chỉ lỗi thật của server lên Sentry; 4xx là lỗi của người dùng.
export function isServerError(e: unknown): boolean {
  return !isAPIError(e) || e.status === 'INTERNAL_SERVER_ERROR';
}

// Lỗi 4xx của auth.api.* là APIError, không có filter nào map → lọt ra Nest thành 500.
export async function authCall<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (!isAPIError(e) || isServerError(e)) throw e;
    throw new HttpException(
      {
        statusCode: e.statusCode,
        code: e.body?.code,
        message: e.body?.message,
      },
      e.statusCode,
    );
  }
}

const staffOAuthError = () =>
  new APIError('FORBIDDEN', {
    code: 'STAFF_OAUTH_FORBIDDEN',
    message: 'Tài khoản nghiệp vụ chỉ đăng nhập bằng email và mật khẩu',
  });

export function createAuth(
  prisma: PrismaClient,
  redis: Redis,
  mail: MailService,
) {
  const cookieDomain = optionalEnv('COOKIE_DOMAIN');
  const turnstileSecret = optionalEnv('TURNSTILE_SECRET_KEY');
  const google = oauth('GOOGLE');
  const github = oauth('GITHUB');
  const staffUser = async (id: string) =>
    isStaff(
      (await prisma.user.findUnique({ where: { id }, select: { role: true } }))
        ?.role,
    );

  return betterAuth({
    baseURL: requireEnv('BETTER_AUTH_URL'),
    basePath: '/api/auth',
    secret: requireEnv('BETTER_AUTH_SECRET'),
    trustedOrigins: [requireEnv('FE_URL')],
    // Tên / ảnh chỉ đổi qua API của Nest để giữ khoá đơn giảng viên và bước kiểm ảnh; endpoint này bỏ qua cả hai.
    disabledPaths: ['/update-user'],
    database: prismaAdapter(prisma, { provider: 'postgresql' }),
    // Redis là lớp đọc nhanh; bảng session vẫn là nguồn chính.
    secondaryStorage: redisStorage(redis),
    // freshAge 0: xem danh sách phiên và huỷ liên kết không đòi phiên mới tạo trong 24 giờ (mặc định Better Auth).
    // Thao tác nặng (đổi mật khẩu, bật/tắt 2FA) đã hỏi lại mật khẩu; bắt đăng nhập lại chỉ cản người đang cần đá thiết bị lạ.
    session: { storeSessionInDatabase: true, freshAge: 0 },
    advanced: {
      ipAddress: { ipAddressHeaders: ['x-real-ip'] },
      // Khớp UUID v7 của 40 bảng còn lại.
      database: { generateId: () => uuidv7() },
      crossSubDomainCookies: { enabled: !!cookieDomain, domain: cookieDomain },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      // Lộ mật khẩu → đặt lại là đá mọi phiên, kể cả kẻ gian.
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        // Admin mời moderator = reset password với redirectTo ?invite=1. url đã mã hoá
        // callbackURL nên phải parse, không tìm chuỗi thô được. Kiểm thêm role: endpoint
        // reset là public, ai cũng gửi được ?invite=1 để học viên nhận mail "lời mời" giả.
        const row = await prisma.user.findUnique({
          where: { id: user.id },
          select: { role: true, moderatorProfile: { select: { contactEmail: true } } },
        });
        const invite =
          isStaff(row?.role) &&
          !!new URL(url).searchParams
            .get('callbackURL')
            ?.includes('invite=1');
        const contact = row?.moderatorProfile?.contactEmail;
        if (invite) void mail.sendStaffInvite(contact ?? user.email, url, user.email);
        else if (contact) void mail.sendResetPassword(contact, url, user.email);
        else void mail.sendResetPassword(user.email, url);
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      expiresIn: 60 * 60 * 24,
      sendVerificationEmail: async ({ user, url }) => {
        void mail.sendVerification(user.email, url);
      },
    },
    // Liên kết từ Cài đặt → Bảo mật: người dùng đang đăng nhập và tự xác thực với provider,
    // nên nhận cả tài khoản Google/GitHub dùng email khác. Tự liên kết lúc đăng nhập vẫn đòi trùng email đã xác minh.
    account: { accountLinking: { allowDifferentEmails: true } },
    // Provider thiếu key thì bỏ hẳn (dev có thể không cấu hình OAuth).
    socialProviders: {
      ...(google && { google }),
      ...(github && { github }),
    },
    user: {
      // Chỉ ghi qua PATCH /me/preferences (có validate enum). input: false → client gửi kèm
      // lúc sign-up/updateUser thì Better Auth trả 400 FIELD_NOT_ALLOWED.
      additionalFields: {
        occupation: { type: 'string', required: false, input: false },
        level: { type: 'string', required: false, input: false },
      },
    },
    // Chặn staff đăng nhập Google/GitHub. APIError thiếu `code` thì Better Auth biến thành 500;
    // có code thì redirect về errorCallbackURL?error=STAFF_OAUTH_FORBIDDEN.
    databaseHooks: {
      // Chặn ngay lúc link: không thì account Google đã gắn vào TK staff trước khi tới hook session.
      account: {
        create: {
          before: async (account) => {
            if (
              account.providerId !== 'credential' &&
              (await staffUser(account.userId))
            )
              throw staffOAuthError();
          },
        },
      },
      // Account Google/GitHub đã link từ trước khi thành staff → không qua hook trên, chặn lúc tạo session:
      // /callback/* (luồng redirect) và /sign-in/social (đăng nhập bằng idToken, tạo session ngay).
      // ctx null khi session tạo ngoài request.
      session: {
        create: {
          before: async (session, ctx) => {
            const social =
              ctx?.path?.startsWith('/callback/') ||
              ctx?.path === '/sign-in/social';
            if (social && (await staffUser(session.userId)))
              throw staffOAuthError();
          },
        },
      },
    },
    rateLimit: {
      enabled: true, // mặc định Better Auth chỉ bật ở production
      storage: 'secondary-storage',
      // Mặc định /request-password-reset là 3 lần/60s → ~180 mail/giờ tới hộp thư người khác.
      customRules: {
        // Bộ đếm nằm ở Redis: giới hạn endpoint này thì mất Redis là frontend không đọc được phiên.
        '/get-session': false,
        '/sign-up/email': { window: 600, max: 3 },
        '/request-password-reset': { window: 600, max: 3 },
      },
    },
    plugins: [
      ...(turnstileSecret ? [captcha({
        provider: 'cloudflare-turnstile',
        secretKey: turnstileSecret,
        allowedHostnames: [new URL(requireEnv('FE_URL')).hostname],
        endpoints: ['/sign-in/email', '/sign-up/email', '/request-password-reset'],
      })] as const : [] as const),
      admin({ ac, roles, defaultRole: 'student', adminRoles: ['admin'] }),
      // TOTP + mã dự phòng. Chỉ chặn /sign-in/email: đăng nhập Google/GitHub dựa vào 2FA của chính provider.
      // Bật/tắt đòi mật khẩu → tài khoản chỉ có mạng xã hội phải tạo mật khẩu trước (POST /me/password).
      twoFactor({ issuer: 'Aolumi' }),
    ] as const,
    // /api/auth/* mount ngoài pipeline Nest và Better Auth tự catch lỗi →
    // SentryGlobalFilter không thấy. Khai báo onError thì Better Auth bỏ log
    // mặc định → tự log lại.
    onAPIError: {
      onError: (e, ctx) => {
        if (!isServerError(e)) return;
        Sentry.captureException(e);
        ctx.logger.error('Better Auth error', e);
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
export type AuthSession = Auth['$Infer']['Session'];
