import { isStaff } from './instructor-role.ts';
import { isLearnerPath } from './private-routes.ts';

// Để URL parser quyết định: nó bỏ tab/xuống dòng nên "/\t/evil.com" thành "//evil.com".
export function safeRedirect(value: string | null | undefined): string {
  if (!value?.startsWith('/')) return '/';
  const base = 'http://n';
  const url = new URL(value, base);
  return url.origin === base ? url.pathname + url.search + url.hash : '/';
}

// Đích sau khi đăng nhập. Tài khoản nghiệp vụ vào khu quản trị nếu không có đích, hoặc đích là trang họ không được xem.
export function afterSignIn(user: Parameters<typeof isStaff>[0], redirect: string | null | undefined): string {
  const to = safeRedirect(redirect);
  return isStaff(user) && isLearnerPath(to.split(/[?#]/)[0]) ? '/admin' : to;
}

// Link chéo login ↔ register giữ trang đích; không có đích (hoặc '/') thì để link trơn.
export function withRedirect(path: string, redirect: string | null | undefined): string {
  const to = safeRedirect(redirect);
  return to === '/' ? path : `${path}?redirect=${encodeURIComponent(to)}`;
}
