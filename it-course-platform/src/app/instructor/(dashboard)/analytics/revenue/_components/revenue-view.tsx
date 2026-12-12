// src/app/instructor/(dashboard)/analytics/revenue/_components/revenue-view.tsx
'use client';

import { PAGE, PageHeader } from '@/components/layout/instructor-page';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { cn } from 'cn';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { RevenueBody as Loading } from '@/components/skeletons/revenue-skeleton';
import { ScorecardSkeleton } from '@/components/skeletons/scorecard-skeleton';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { getSales } from '@/lib/api/analytics';
import { getEarningsSummary } from '@/lib/api/revenue';
import { formatVnd } from '@/types/revenue';
import type { EarningsSummary } from '@/types/revenue';
import type { RevenueRange } from '@/types/analytics';
import { AnalyticsEmpty } from '../../_components/analytics-shell';
import { Num, Scorecard } from '../../_components/scorecard';
import { useKeyed } from '../../_components/use-keyed';
import { CourseComparison } from './course-comparison';
import { FunnelPanel } from './funnel-panel';
import { PayoutHistory } from './payout-history';
import { SalesChart } from './sales-chart';

const loadSales = (range: string) => getSales(range as RevenueRange);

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
  const [summary, setSummary] = useState<EarningsSummary | null>(null);
  const [range, setRange] = useState<RevenueRange>('12m');
  const { data: sales, error, reload } = useKeyed(range, loadSales, { keepPrevious: true });

  useEffect(() => {
    getEarningsSummary().then(setSummary, () => toast.error('Không tải được doanh thu'));
  }, []);

  return (
    <div className={PAGE}>
      <PageHeader
        title="Doanh thu & bán hàng"
        description={
          summary
            ? `Bạn nhận ${summary.sharePct}% số tiền học viên thanh toán. Doanh thu được chốt và chuyển khoản hằng tháng.`
            : 'Doanh thu, khoá nào bán tốt và học viên rời đi ở bước nào.'
        }
      />

      {summary ? (
        <Scorecard
          lead={revenueLead(summary)}
          main={{
            label: 'Chờ chốt',
            value: formatVnd(summary.unsettled),
            note:
              summary.deductions > 0
                ? `Đã trừ ${formatVnd(summary.deductions)} của khoá bị hoàn tiền sau khi đã vào kỳ trước`
                : summary.unsettled > 0
                  ? 'Sẽ vào kỳ thanh toán tới'
                  : undefined,
          }}
          stats={[
            { label: 'Chờ chuyển khoản', value: formatVnd(summary.pending) },
            { label: 'Đã nhận', value: formatVnd(summary.paid) },
          ]}
        />
      ) : (
        <ScorecardSkeleton stats={2} />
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
        <AnalyticsEmpty
          icon={AlertTriangle}
          title="Không tải được số liệu bán hàng"
          action={
            <Button variant="outline" size="sm" onClick={reload}>
              <RotateCw data-icon="inline-start" /> Thử lại
            </Button>
          }
        />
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
