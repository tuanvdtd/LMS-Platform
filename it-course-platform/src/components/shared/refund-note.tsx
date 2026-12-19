import Link from 'next/link';
import { cn } from '@/lib/utils';

export function RefundNote({ className }: { className?: string }) {
  return (
    <p className={cn('text-center text-xs text-balance text-muted-foreground', className)}>
      Có thể yêu cầu hoàn tiền trong 7 ngày.{' '}
      <Link
        href="/terms#thanh-toan"
        className="rounded-sm font-medium whitespace-nowrap text-foreground underline underline-offset-4 outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        Xem điều kiện
      </Link>
    </p>
  );
}
