// Trang cần đăng nhập. Dùng chung cho proxy.ts (chặn khách) và useSignOut (trang đích).
// File thuần, không import alias → test bằng node:test.
export const PRIVATE_PREFIXES = [
  '/my-learning', '/cart', '/orders', '/settings', '/skills', '/certificates', '/notifications',
  '/messages', '/learn', '/onboarding', '/checkout', '/instructor', '/admin', '/home', '/posts',
] as const;

// Trang học, mua, dạy: tài khoản nghiệp vụ không dùng được vì back-end trả 403 cho mọi API của chúng.
export const LEARNER_PREFIXES = [
  '/my-learning', '/cart', '/orders', '/settings', '/skills', '/certificates',
  '/messages', '/learn', '/onboarding', '/checkout', '/instructor',
] as const satisfies readonly (typeof PRIVATE_PREFIXES)[number][];

// Khớp theo đoạn: '/learn' khớp '/learn/x' nhưng không khớp '/learning-x'.
const under = (prefixes: readonly string[], path: string) => prefixes.some((p) => path === p || path.startsWith(p + '/'));

export const isPrivatePath = (path: string) => under(PRIVATE_PREFIXES, path);
export const isLearnerPath = (path: string) => under(LEARNER_PREFIXES, path);
