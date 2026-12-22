'use client';

import Link from 'next/link';
import { ClipboardCheck, Home } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { AccountLine } from '@/components/shared/account-line';
import { ErrorScreen } from '@/components/shared/error-screen';

export function OutsiderForbidden({ user }: { user: { email: string } }) {
  return (
    <ErrorScreen
      scene="Guard"
      standalone
      title="Bạn không có quyền xem trang này"
      actions={<Link href="/" className={buttonVariants({ size: 'lg', className: 'w-full sm:w-auto' })}><Home />Về trang chủ</Link>}
      footnote={<AccountLine email={user.email} />}
    >
      Khu quản trị chỉ dành cho tài khoản quản trị viên và kiểm duyệt viên.
    </ErrorScreen>
  );
}

export function ModeratorForbidden({ user }: { user: { email: string } }) {
  return (
    <ErrorScreen
      scene="Guard"
      title="Trang này chỉ dành cho quản trị viên"
      actions={
        <Link href="/admin/course-approvals" className={buttonVariants({ size: 'lg', className: 'w-full sm:w-auto' })}><ClipboardCheck />Về hàng đợi duyệt khoá</Link>
      }
      footnote={<AccountLine email={user.email} />}
    >
      Tài khoản kiểm duyệt có quyền truy cập hàng đợi duyệt khoá học, báo cáo vi phạm, ngân hàng kỹ năng và trang tài khoản của tôi.
    </ErrorScreen>
  );
}
