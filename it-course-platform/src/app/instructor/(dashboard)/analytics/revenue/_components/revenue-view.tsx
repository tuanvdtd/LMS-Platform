// src/app/instructor/(dashboard)/analytics/revenue/_components/revenue-view.tsx
'use client';

import { PAGE, PageHeader } from '@/components/layout/instructor-page';
import { cn } from 'cn';
import { useState } from 'react';
import { RevenueBody as Loading } from '@/components/skeletons/revenue-skeleton';
import { ScorecardSkeleton } from '@/components/skeletons/scorecard-skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { getSales } from '@/lib/api/analytics';
import { getEarningsSummary } from '@/lib/api/revenue';
import { formatVnd } from '@/types/revenue';
import type { EarningsSummary } from '@/types/revenue';
import type { RevenueRange } from '@/types/analytics';
import { nextPayout, payoutSteps } from '../../../_components/next-payout';
import { RetryEmpty } from '../../_components/analytics-shell';
import { Num, Scorecard } from '../../_components/scorecard';
import { useKeyed } from '../../_components/use-keyed';
import { CourseComparison } from './course-comparison';
import { FunnelPanel } from './funnel-panel';
import { PayoutHistory } from './payout-history';
import { SalesChart } from './sales-chart';

const loadSales = (range: string) => getSales(range as RevenueRange);
const loadSummary = () => getEarningsSummary();

const RANGES: { value: RevenueRange; label: string }[] = [
  { value: '30d', label: '30 ngày' },
  { value: '12m', label: '12 tháng' },
];

function revenueLead({ unsettled, pending, paid }: EarningsSummary) {
  if (!unsettled && !pending && !paid) return <>Chưa có khoản doanh thu nào.</>;
  return (
    <>
      {unsettled > 0 ? (
        <>
          <Num>{formatVnd(unsettled)}</Num> sẽ vào kỳ thanh toán tới.
        </>
      ) : (
        <>Chưa có khoản mới chờ chốt.</>
      )}
      {pending > 0 && (
        <>
          {' '}
          <Num>{formatVnd(pending)}</Num> đang chờ chuyển khoản.
        </>
      )}
    </>
  );
}

export function RevenueView() {
  const [range, setRange] = useState<RevenueRange>('12m');
  const { data: sales, error, reload } = useKeyed(range, loadSales, { keepPrevious: true });
  const { data: summary, error: summaryError, reload: reloadSummary } = useKeyed('me', loadSummary);
  const next = summary && nextPayout(summary);

  return (
    <div className={PAGE}>
      <PageHeader
        title="Doanh thu & bán hàng"
        description={
          summary
            ? `Bạn nhận ${summary.sharePct}% số tiền học viên thanh toán. Doanh thu được chốt và chuyển khoản hằng tháng.`
            : 'Theo dõi doanh thu, hiệu quả bán hàng và tỉ lệ chuyển đổi của từng khoá học.'
        }
      />

      {summaryError ? (
        <RetryEmpty title="Không thể tải doanh thu" onRetry={reloadSummary} />
      ) : summary && next ? (
        <Scorecard
          lead={revenueLead(summary)}
          main={{ label: next.label, value: formatVnd(next.amount), note: next.note }}
          stats={payoutSteps(summary)}
        />
      ) : (
        <ScorecardSkeleton stats={3} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <h2 className="text-xl font-extrabold text-foreground">Bán hàng</h2>
        <ToggleGroup variant="outline" aria-label="Khoảng thời gian của số liệu bán hàng" value={[range]} onValueChange={(v) => v[0] && setRange(v[0] as RevenueRange)}>
          {RANGES.map((r) => (
            <ToggleGroupItem key={r.value} value={r.value} className="min-h-11 px-3 sm:min-h-9 aria-pressed:bg-(--primary-light) aria-pressed:text-primary">
              {r.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {error ? (
        <RetryEmpty title="Không thể tải số liệu bán hàng" onRetry={reload} />
      ) : !sales ? (
        <Loading />
      ) : (
        <>
          <div className={cn('flex flex-col gap-6 transition-opacity', sales.range !== range && 'opacity-50')} aria-busy={sales.range !== range}>
            <SalesChart sales={sales} />
            <CourseComparison courses={sales.courses} range={sales.range} />
          </div>
          <FunnelPanel courses={sales.courses} range={range} />
        </>
      )}

      <PayoutHistory />
    </div>
  );
}
