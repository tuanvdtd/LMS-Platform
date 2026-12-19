import { PAGE } from '@/components/layout/instructor-page';
import { Skeleton } from '@/components/ui/skeleton';
import { ScorecardSkeleton } from './scorecard-skeleton';

// Thân trang Học viên: bảng điểm, hàng lọc + sắp xếp, bảng (xl) hoặc danh sách (hẹp hơn).
export function AnalyticsStudentsBody() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-busy="true" aria-label="Đang tải">
      <ScorecardSkeleton stats={4} />
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <Skeleton className="h-11 sm:h-8 lg:w-80" />
          <div className="flex gap-2">
            <Skeleton className="h-11 flex-1 sm:h-8 sm:w-52 sm:flex-none" />
            <Skeleton className="h-11 w-36 sm:h-8" />
          </div>
        </div>
        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-8 w-24 shrink-0" />
          ))}
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="h-10 border-b xl:bg-muted" />
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex items-start gap-3 border-b px-4 py-4 last:border-b-0 xl:items-center xl:gap-6">
            <Skeleton className="mt-0.5 size-4 shrink-0 xl:mt-0" />
            <div className="flex flex-1 flex-col gap-2 xl:w-44 xl:flex-none">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3.5 w-3/4 max-w-md xl:w-24" />
              <Skeleton className="h-3 w-1/2 max-w-xs xl:hidden" />
            </div>
            <div className="hidden flex-1 xl:block">
              <Skeleton className="h-4 w-56" />
            </div>
            <Skeleton className="hidden h-2 w-32 xl:block" />
            <Skeleton className="hidden h-4 w-24 xl:block" />
            <Skeleton className="hidden h-5 w-24 rounded-full xl:block" />
            <Skeleton className="hidden h-4 w-20 xl:block" />
            <Skeleton className="size-6 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AnalyticsStudentsSkeleton() {
  return (
    <div className={PAGE}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-40 sm:h-9" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <Skeleton className="h-11 w-80 max-w-full" />
      </div>
      <AnalyticsStudentsBody />
    </div>
  );
}
