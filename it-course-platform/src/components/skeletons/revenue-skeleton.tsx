// src/components/skeletons/revenue-skeleton.tsx
import { PAGE } from '@/components/layout/instructor-page';
import type { ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { ScorecardSkeleton } from './scorecard-skeleton';

function PanelSkeleton({ action, children }: { action?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

// Biểu đồ doanh thu, bảng so sánh 4 dòng, phễu 4 bước.
export function RevenueBody() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-busy="true" aria-label="Đang tải">
      <PanelSkeleton>
        <Skeleton className="h-60 w-full" />
      </PanelSkeleton>
      <PanelSkeleton>
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </PanelSkeleton>
      <PanelSkeleton action={<Skeleton className="h-9 w-full sm:w-96" />}>
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-11 w-full" />
        ))}
        <Skeleton className="h-16 w-full" />
      </PanelSkeleton>
    </div>
  );
}

export function RevenueSkeleton() {
  return (
    <div className={PAGE}>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-64 sm:h-9" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <ScorecardSkeleton stats={2} />
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Skeleton className="h-7 w-32" />
        <Skeleton className="h-9 w-44" />
      </div>
      <RevenueBody />
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  );
}
