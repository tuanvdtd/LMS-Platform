'use client';

import Link from 'next/link';
import { authClient } from '@/lib/auth-client';
import { isStaff } from '@/lib/instructor-role';

export function HideForStaff({ children }: { children: React.ReactNode }) {
  return isStaff(authClient.useSession().data?.user) ? null : children;
}

// Cột "Học viên" của footer: footer nằm ở layout chung nên đổi link theo người xem.
// Đang tải session thì hiện link của khách (footer nằm cuối trang, đổi muộn không ai thấy).
export function FooterAccountLinks({ className }: { className: string }) {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const items = !user
    ? [
        { label: 'Đăng ký miễn phí', href: '/register' },
        { label: 'Đăng nhập', href: '/login' },
      ]
    : isStaff(user)
      ? [{ label: 'Khu quản trị', href: '/admin' }]
      : [
          { label: 'Học tập của tôi', href: '/my-learning' },
          { label: 'Hồ sơ năng lực', href: '/skills' },
          { label: 'Chứng chỉ', href: '/certificates' },
        ];
  return (
    <ul className="grid gap-1">
      {items.map((i) => (
        <li key={i.href}>
          <Link href={i.href} className={className}>
            {i.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
