// src/app/instructor/(dashboard)/analytics/_components/sell-empty.tsx
import { Landmark, Lock, Tag, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import type { SellStatus } from '@/types/analytics';
import { AnalyticsEmpty } from './analytics-shell';

export function SellEmpty({ status }: { status: SellStatus }) {
  if (status === 'not_premium') {
    return (
      <AnalyticsEmpty icon={Lock}
        title="Chưa thể bán khoá có phí"
        action={
          <Link href="/instructor/verification" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Đăng ký giảng viên cao cấp
          </Link>
        }
      >
        Giảng viên cao cấp mới đặt được giá trả phí cho khoá học.
      </AnalyticsEmpty>
    );
  }
  if (status === 'missing_payout') {
    return (
      <AnalyticsEmpty icon={Landmark}
        title="Chưa có tài khoản nhận tiền"
        action={
          <Link href="/instructor/profile" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Khai tài khoản nhận tiền
          </Link>
        }
      >
        Bạn đã là giảng viên cao cấp. Khai tài khoản ngân hàng là đặt được giá trả phí cho khoá học.
      </AnalyticsEmpty>
    );
  }
  return (
    <AnalyticsEmpty icon={Tag}
      title="Chưa có khoá có phí"
      action={
        <Link href="/instructor/courses" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
          Đến quản lý khoá học
        </Link>
      }
    >
      Đặt giá cho khoá trong trang quản lý khoá học (giá khoá cố định sau lần xuất bản đầu).
    </AnalyticsEmpty>
  );
}

// Khoá có phí đã bán nhưng chưa có nơi chuyển tiền: vẫn hiện doanh thu, kèm lời nhắc.
export function PayoutMissingNote() {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">
      <TriangleAlert className="size-4 shrink-0" aria-hidden />
      <span>Chưa có tài khoản nhận tiền nên doanh thu chưa chuyển được cho bạn.</span>
      <Link href="/instructor/profile" className="font-semibold underline underline-offset-2">
        Khai tài khoản
      </Link>
    </p>
  );
}
