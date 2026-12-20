'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PAGE, PageHeader } from '@/components/layout/instructor-page';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { getEarningsSummary } from '@/lib/api/revenue';
import { formatVnd } from '@/types/revenue';
import { nextPayout, payoutSteps } from '../../_components/next-payout';
import { RetryEmpty } from '../../analytics/_components/analytics-shell';
import { useKeyed } from '../../analytics/_components/use-keyed';
import { PayoutAccountCard } from './payout-account-card';

const loadSummary = () => getEarningsSummary();

export default function PayoutView() {
  const { data: summary, error, reload } = useKeyed('me', loadSummary);
  const next = summary && nextPayout(summary);

  return (
    <div className={PAGE}>
      <PageHeader title="Tài khoản nhận tiền" description="Tài khoản ngân hàng nhận doanh thu sau mỗi kỳ thanh toán hằng tháng." />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <PayoutAccountCard pending={summary?.pending ?? null} />
        <section aria-labelledby="next-payout-title" className="space-y-4 rounded-2xl border bg-card p-5">
          {error ? (
            <RetryEmpty title="Không thể tải số tiền kỳ tới" onRetry={reload} />
          ) : !summary || !next ? (
            <Skeleton className="h-48 w-full" />
          ) : (
            <>
              <div className="space-y-1">
                <h2 id="next-payout-title" className="text-sm font-semibold">
                  {next.label}
                </h2>
                <p className="text-3xl font-extrabold tabular-nums">{formatVnd(next.amount)}</p>
                <p className="text-sm text-pretty text-muted-foreground">{next.note}</p>
              </div>
              <dl className="divide-y border-t">
                {payoutSteps(summary).map((s) => (
                  <div key={s.label} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 py-2.5">
                    <dt className="text-sm">{s.label}</dt>
                    <dd className="font-bold tabular-nums">{s.value}</dd>
                    <dd className="col-span-2 text-xs text-pretty text-muted-foreground">{s.note}</dd>
                  </div>
                ))}
              </dl>
              <Link href="/instructor/analytics/revenue#lich-su-thanh-toan" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                Xem lịch sử thanh toán
                <ArrowRight data-icon="inline-end" />
              </Link>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
