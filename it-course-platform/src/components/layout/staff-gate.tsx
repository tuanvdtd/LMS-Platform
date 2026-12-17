'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { AccountLine } from '@/components/shared/account-line';
import { ErrorScreen } from '@/components/shared/error-screen';
import { buttonVariants } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { isStaff } from '@/lib/instructor-role';
import { isLearnerPath } from '@/lib/private-routes';

// Chặn tài khoản nghiệp vụ ở trang của học viên và giảng viên. Chưa biết vai trò thì cứ hiện trang, để học viên không phải chờ.
export function StaffGate({ children }: { children: React.ReactNode }) {
  const user = authClient.useSession().data?.user;
  const pathname = usePathname();
  if (!user || !isStaff(user) || !isLearnerPath(pathname)) return children;
  return (
    <ErrorScreen
      scene="Guard"
      standalone
      title="Bạn không có quyền xem trang này"
      actions={<Link href="/admin" className={buttonVariants({ size: 'lg', className: 'w-full sm:w-auto' })}><ShieldCheck />Về khu quản trị</Link>}
      footnote={<AccountLine email={user.email} />}
    >
      Trang này chỉ dành cho học viên và giảng viên. Tài khoản quản trị không học, mua hay dạy khoá học.
    </ErrorScreen>
  );
}
