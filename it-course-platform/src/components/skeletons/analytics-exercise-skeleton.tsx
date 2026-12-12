import { PAGE } from '@/components/layout/instructor-page';
import { Skeleton } from '@/components/ui/skeleton';
import { ScorecardSkeleton } from './scorecard-skeleton';

// Chi tiết bài code: tiêu đề, bảng điểm, thanh kết quả, bảng test.
export function AnalyticsExerciseSkeleton() {
  return (
    <div className={PAGE} role="status" aria-busy="true" aria-label="Đang tải">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-8 w-80 max-w-full sm:h-9" />
        <Skeleton className="h-4 w-40" />
      </div>
      <ScorecardSkeleton stats={4} />
      <Skeleton className="h-28 w-full rounded-xl" />
      <div className="flex flex-col gap-2 rounded-xl border bg-card p-5">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}
