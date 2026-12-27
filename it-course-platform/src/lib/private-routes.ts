// Trang cần đăng nhập. Dùng chung cho proxy.ts (chặn khách) và useSignOut (trang đích).
// File thuần, không import alias → test bằng node:test.
export const PRIVATE_PREFIXES = [
  '/my-learning', '/cart', '/orders', '/settings', '/skills', '/certificates', '/notifications',
  '/messages', '/learn', '/onboarding', '/checkout', '/instructor', '/admin', '/home', '/posts',
] as const;

// Trang chủ và trang học, mua, dạy: tài khoản nghiệp vụ không dùng, back-end trả 403 cho API của chúng.
// Thêm trang mới dành riêng cho học viên hoặc giảng viên thì khai vào đây.
export const LEARNER_PREFIXES = [
  '/my-learning', '/cart', '/orders', '/settings', '/skills', '/certificates',
  '/messages', '/learn', '/onboarding', '/checkout', '/instructor', '/', '/home', '/teach',
] as const;

// Khớp theo đoạn: '/learn' khớp '/learn/x' nhưng không khớp '/learning-x'.
const under = (prefixes: readonly string[], path: string) => prefixes.some((p) => path === p || path.startsWith(p + '/'));

export const isPrivatePath = (path: string) => under(PRIVATE_PREFIXES, path);
export const isLearnerPath = (path: string) => under(LEARNER_PREFIXES, path);
