import { getSessionCookie } from 'better-auth/cookies';
import { type NextRequest, NextResponse } from 'next/server';
import { isStaff } from '@/lib/instructor-role';
import { isPrivatePath } from '@/lib/private-routes';
import { afterSignIn, safeRedirect } from '@/lib/safe-redirect';

const AUTH_PAGES = ['/login', '/register', '/forgot-password', '/two-factor'];
const HOME_PAGES = ['/', '/home'];

type User = { role?: string | null };

// Cookie còn nhưng phiên đã bị thu hồi/hết hạn thì BE trả null kèm Set-Cookie xoá cookie: chuyển tiếp cho trình duyệt.
// BE không phản hồi thì tin cookie như trước.
async function checkSession(request: NextRequest): Promise<{ signedIn: boolean; user?: User; setCookies: string[] }> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/get-session`, {
      headers: { cookie: request.headers.get('cookie') ?? '' },
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    const session: { user: User } | null = res.ok ? await res.json() : null;
    return { signedIn: session !== null, user: session?.user, setCookies: res.headers.getSetCookie() };
  } catch {
    return { signedIn: true, setCookies: [] };
  }
}

function route(request: NextRequest, signedIn: boolean, user: User | undefined) {
  const { pathname, search } = request.nextUrl;
  // Không có /reset-password: user đang đăng nhập vẫn bấm được link đặt lại
  if (signedIn && AUTH_PAGES.includes(pathname)) {
    const to = afterSignIn(user, request.nextUrl.searchParams.get('redirect'));
    return NextResponse.redirect(new URL(to, request.url));
  }
  if (isStaff(user) && HOME_PAGES.includes(pathname)) return NextResponse.redirect(new URL('/courses', request.url));
  // Trang chủ thành viên ở /home: rewrite (giữ URL '/') để trang '/' của khách không phải đọc cookie, render tĩnh.
  if (signedIn && pathname === '/') return NextResponse.rewrite(new URL('/home', request.url));
  if (!signedIn && isPrivatePath(pathname)) {
    const url = new URL('/login', request.url);
    url.searchParams.set('redirect', safeRedirect(pathname + search));
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

// Trang riêng tư chỉ kiểm tra có cookie: cookie hỏng → API trả 401, interceptor lib/api/client.ts đưa về /login.
// Trang chủ và trang đăng nhập hỏi BE: cookie cũ sẽ hiện nhầm trang thành viên hoặc chặn đường đăng nhập lại,
// và tài khoản nghiệp vụ được chuyển sang trang khác.
// Prod cần COOKIE_DOMAIN để FE đọc được cookie do back-end set.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let signedIn = !!getSessionCookie(request);
  let user: User | undefined;
  let setCookies: string[] = [];
  if (signedIn && [...HOME_PAGES, ...AUTH_PAGES].includes(pathname)) {
    ({ signedIn, user, setCookies } = await checkSession(request));
  }
  const res = route(request, signedIn, user);
  for (const c of setCookies) res.headers.append('set-cookie', c);
  return res;
}

// Literal (Next bỏ qua biến). Rộng: mọi trang trừ _next, tunnel Sentry (/monitoring) và file tĩnh theo đuôi;
// không loại mọi path có dấu chấm để slug kiểu "node.js-basics" vẫn được chặn.
export const config = {
  matcher: ['/((?!_next|monitoring|.*\\.(?:ico|png|jpg|jpeg|svg|webp|gif|txt|xml|webmanifest)$).*)'],
};
