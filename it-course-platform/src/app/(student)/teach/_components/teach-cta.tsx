'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { becomeInstructor } from '@/lib/api/instructor-courses';
import { authClient } from '@/lib/auth-client';
import { isInstructor, isStaff } from '@/lib/instructor-role';
import { cn } from '@/lib/utils';

// CTA trang /teach: khách → đăng ký, học viên → bật vai trò rồi vào dashboard,
// giảng viên → vào dashboard. Các chỗ dùng đọc chung một session.
// onIntent báo rê chuột / focus vào nút chính (cảnh Lumi ở hero phản ứng theo).
export function TeachCta({ onDark = false, onIntent }: { onDark?: boolean; onIntent?: (on: boolean) => void }) {
  const { data, isPending, refetch } = authClient.useSession();
  const router = useRouter();
  const [enabling, setEnabling] = useState(false);

  const intent = onIntent && {
    onPointerEnter: () => onIntent(true),
    onPointerLeave: () => onIntent(false),
    onFocus: () => onIntent(true),
    onBlur: () => onIntent(false),
  };
  // Trên nền ink nút đặc tắt bóng màu, chữ phụ dùng màu của nền ink.
  const primary = cn(buttonVariants({ size: 'lg' }), onDark && 'shadow-none hover:shadow-none');
  const note = cn('text-sm', onDark ? 'text-ink-muted' : 'text-muted-foreground');

  if (isPending) return <Skeleton className={cn('h-11 w-56', onDark && 'bg-ink-hover')} />;

  if (!data) {
    return (
      <div className="flex flex-col items-start gap-2">
        <Link href="/register?redirect=/teach" className={primary} {...intent}>
          Đăng ký để bắt đầu dạy <ArrowRight data-icon="inline-end" />
        </Link>
        <p className={note}>
          Miễn phí, không cần nộp hồ sơ trước. Đã có tài khoản?{' '}
          <Link
            href="/login?redirect=/teach"
            className={cn('font-semibold underline underline-offset-4', onDark && 'text-ink-foreground')}
          >
            Đăng nhập
          </Link>
        </p>
      </div>
    );
  }

  // Tài khoản nghiệp vụ bị BE chặn bật vai trò giảng viên → không hiện nút bấm sẽ lỗi 403.
  if (isStaff(data.user)) {
    return (
      <Link href="/admin" className={cn(primary, 'self-start')} {...intent}>
        Vào khu quản trị <ArrowRight data-icon="inline-end" />
      </Link>
    );
  }

  if (isInstructor(data.user)) {
    return (
      <div className="flex flex-col items-start gap-2">
        <Link href="/instructor" className={primary} {...intent}>
          Vào trang giảng viên <ArrowRight data-icon="inline-end" />
        </Link>
        <p className={note}>Bạn đã là giảng viên.</p>
      </div>
    );
  }

  async function enable() {
    setEnabling(true);
    try {
      await becomeInstructor();
    } catch {
      toast.error('Không thể bật vai trò giảng viên, vui lòng thử lại');
      setEnabling(false);
      return;
    }
    // refetch lỗi vẫn đi tiếp: layout /instructor đọc lại session. Endpoint idempotent nên bấm lại an toàn.
    await refetch().catch(() => undefined);
    router.push('/instructor');
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button size="lg" onClick={enable} isLoading={enabling} className={cn(onDark && 'shadow-none hover:shadow-none')} {...intent}>
        Bắt đầu dạy học <ArrowRight data-icon="inline-end" />
      </Button>
      <p className={note}>Miễn phí. Không cần nộp hồ sơ trước.</p>
    </div>
  );
}
