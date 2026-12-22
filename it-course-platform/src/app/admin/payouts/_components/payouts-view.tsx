'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useKeyed } from '@/app/instructor/(dashboard)/analytics/_components/use-keyed';
import { AdminPayoutsSkeleton } from '@/components/skeletons/admin-payouts-skeleton';
import { listPayoutPeriods } from '@/lib/api/admin';
import { cn } from '@/lib/utils';
import { formatPeriod, type PayoutPeriod } from '@/types/revenue';
import { ClosedPeriodView } from './closed-period';
import { OpenPeriodView } from './open-period';
import { LoadError } from './payout-ui';

function periodState(p: PayoutPeriod): { label: string; todo: boolean } {
  if (!p.closedAt) return p.closable ? { label: 'Chờ chốt', todo: true } : { label: 'Đang mở', todo: false };
  if (p.pendingCount > 0) return { label: `Còn ${p.pendingCount} khoản`, todo: true };
  return { label: p.paidCount > 0 ? 'Hoàn tất' : 'Không có khoản chi', todo: false };
}

export function PayoutsView() {
  const router = useRouter();
  const wanted = useSearchParams().get('period');
  const { data: periods, error, reload } = useKeyed('periods', listPayoutPeriods, { keepPrevious: true });

  if (error) return <LoadError title="Không thể tải các kỳ chi trả" onRetry={reload} />;
  if (!periods) return <AdminPayoutsSkeleton />;

  // Mặc định mở kỳ cũ nhất còn việc phải làm.
  const current = periods.find((p) => p.period === wanted) ?? periods.findLast((p) => periodState(p).todo) ?? periods[0];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-extrabold">Chi trả giảng viên</h1>
      <div className="grid gap-6 xl:grid-cols-[11rem_minmax(0,1fr)]">
        <nav aria-label="Kỳ chi trả" className="-mx-1 flex gap-1 overflow-x-auto px-1 py-1 xl:flex-col xl:overflow-visible">
          {periods.map((p) => {
            const s = periodState(p);
            const active = p.period === current.period;
            return (
              <button
                key={p.period}
                type="button"
                aria-current={active ? 'true' : undefined}
                onClick={() => router.replace(`/admin/payouts?period=${p.period}`, { scroll: false })}
                className={cn(
                  'shrink-0 cursor-pointer rounded-lg px-3 py-2 text-left outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
                  active ? 'bg-primary-soft' : 'hover:bg-secondary',
                )}
              >
                <span className={cn('block text-sm font-semibold whitespace-nowrap', active && 'text-primary')}>{formatPeriod(p.period)}</span>
                <span className={cn('block text-xs', s.todo ? 'font-medium text-warning' : 'text-muted-foreground')}>{s.label}</span>
              </button>
            );
          })}
        </nav>
        {current.closedAt ? (
          <ClosedPeriodView key={current.period} period={current.period} onChanged={reload} />
        ) : (
          <OpenPeriodView
            key={current.period}
            period={current}
            onClosed={() => {
              router.replace(`/admin/payouts?period=${current.period}`, { scroll: false });
              reload();
            }}
          />
        )}
      </div>
    </div>
  );
}
