// src/app/instructor/(dashboard)/analytics/revenue/_components/sales-chart.tsx
'use client';

import { fmtNum } from '@/lib/analytics';
import { formatVnd } from '@/types/revenue';
import type { Sales } from '@/types/analytics';
import { Panel } from '../../_components/analytics-shell';
import { RevenueBars } from '../../_components/revenue-bars';
import { PayoutMissingNote, SellEmpty } from '../../_components/sell-empty';

export function SalesChart({ sales }: { sales: Sales }) {
  return (
    <Panel
      title="Doanh thu"
      description={sales.canSell ? `Bạn nhận ${formatVnd(sales.totals.earned)} · ${fmtNum(sales.totals.sales)} lượt bán` : undefined}
    >
      {sales.canSell ? (
        <div className="flex flex-col gap-4">
          {sales.sellStatus === 'missing_payout' && <PayoutMissingNote />}
          <RevenueBars points={sales.series} range={sales.range} />
        </div>
      ) : (
        <SellEmpty status={sales.sellStatus} />
      )}
    </Panel>
  );
}
