import { getSessionCookie } from 'better-auth/cookies';
import { type NextRequest, NextResponse } from 'next/server';
import { isPrivatePath } from '@/lib/private-routes';
import { safeRedirect } from '@/lib/safe-redirect';

const AUTH_PAGES = ['/login', '/register', '/forgot-password', '/two-factor'];

// Cookie còn nhưng phiên đã bị thu hồi/hết hạn thì BE trả null kèm Set-Cookie xoá cookie: chuyển tiếp cho trình duyệt.
// BE không phản hồi thì tin cookie như trước.
async function checkSession(request: NextRequest) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/get-session`, {
      headers: { cookie: request.headers.get('cookie') ?? '' },
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    return { signedIn: res.ok && (await res.json()) !== null, setCookies: res.headers.getSetCookie() };
  } catch {
    return { signedIn: true, setCookies: [] };
  }
}

function route(request: NextRequest, signedIn: boolean) {
  const { pathname, search } = request.nextUrl;
  // Không có /reset-password: user đang đăng nhập vẫn bấm được link đặt lại
  if (signedIn && AUTH_PAGES.includes(pathname)) {
    const to = safeRedirect(request.nextUrl.searchParams.get('redirect'));
    return NextResponse.redirect(new URL(to, request.url));
  }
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
// '/' và trang đăng nhập hỏi BE vì ở đó cookie cũ sẽ hiện nhầm trang thành viên hoặc chặn đường đăng nhập lại.
// Prod cần COOKIE_DOMAIN để FE đọc được cookie do back-end set.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let signedIn = !!getSessionCookie(request);
  let setCookies: string[] = [];
  if (signedIn && (pathname === '/' || AUTH_PAGES.includes(pathname))) {
    ({ signedIn, setCookies } = await checkSession(request));
  }
  const res = route(request, signedIn);
  for (const c of setCookies) res.headers.append('set-cookie', c);
  return res;
}

// Literal (Next bỏ qua biến). Rộng: mọi trang trừ _next, tunnel Sentry (/monitoring) và file tĩnh theo đuôi;
// không loại mọi path có dấu chấm để slug kiểu "node.js-basics" vẫn được chặn.
export const config = {
  matcher: ['/((?!_next|monitoring|.*\\.(?:ico|png|jpg|jpeg|svg|webp|gif|txt|xml|webmanifest)$).*)'],
};
