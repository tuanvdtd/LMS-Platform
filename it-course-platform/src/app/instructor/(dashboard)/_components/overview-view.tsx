// src/app/instructor/(dashboard)/_components/overview-view.tsx
'use client';

import { AlertTriangle, CheckCircle2, RotateCw } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { InstructorDashboardSkeleton } from '@/components/skeletons/instructor-dashboard-skeleton';
import { Button, buttonVariants } from '@/components/ui/button';
import { getOverview } from '@/lib/api/analytics';
import type { InstructorOverview } from '@/types/analytics';
import { AnalyticsEmpty } from '../analytics/_components/analytics-shell';
import { CreateCourseDialog } from '../courses/_components/create-course-dialog';
import { RevenueBars } from '../analytics/_components/revenue-bars';
import { PayoutMissingNote, SellEmpty } from '../analytics/_components/sell-empty';
import { OverviewAtRisk } from './overview-at-risk';
import { OverviewNumbers } from './overview-numbers';
import { OverviewReviews } from './overview-reviews';
import { OverviewTodo, todoItems } from './overview-todo';

export function OverviewView() {
  const [data, setData] = useState<InstructorOverview | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    getOverview().then(
      (d) => live && setData(d),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [attempt]);

  const retry = () => {
    setFailed(false);
    setAttempt((n) => n + 1);
  };

  if (failed) {
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <AnalyticsEmpty
          icon={AlertTriangle}
          title="Không tải được tổng quan"
          action={
            <Button variant="outline" size="sm" onClick={retry}>
              <RotateCw data-icon="inline-start" /> Thử lại
            </Button>
          }
        />
      </div>
    );
  }
  if (!data) return <InstructorDashboardSkeleton />;

  const items = todoItems(data.todo);
  return (
    <div className="flex flex-1 flex-col gap-8 overflow-y-auto p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-balance text-foreground">Xin chào, {data.name}</h1>
          <p className="flex items-center gap-2 text-lg text-foreground">
            {items.length > 0 ? (
              `Có ${items.length} việc đang chờ bạn.`
            ) : (
              <>
                <CheckCircle2 className="size-5 shrink-0 text-success" aria-hidden /> Không có việc tồn đọng.
              </>
            )}
          </p>
        </div>
        <CreateCourseDialog />
      </header>

      <OverviewNumbers data={data} />

      {items.length > 0 && <OverviewTodo items={items} />}

      <section aria-labelledby="overview-revenue" className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="overview-revenue" className="text-lg font-bold text-foreground">Doanh thu 12 tháng</h2>
          {data.canSell && (
            <Link href="/instructor/analytics/revenue" className={buttonVariants({ variant: 'link', size: 'sm' })}>
              Xem chi tiết
            </Link>
          )}
        </div>
        {data.canSell ? (
          <>
            {data.sellStatus === 'missing_payout' && <PayoutMissingNote />}
            <RevenueBars points={data.revenue12m} range="12m" />
          </>
        ) : (
          <SellEmpty status={data.sellStatus} />
        )}
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <OverviewAtRisk rows={data.atRisk} topCourseId={data.todo.highRisk.topCourseId} />
        <OverviewReviews reviews={data.reviews} />
      </div>
    </div>
  );
}
