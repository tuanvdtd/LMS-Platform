import { PAGE } from '@/components/layout/instructor-page';
import { Skeleton } from '@/components/ui/skeleton';
import { ScorecardSkeleton } from './scorecard-skeleton';

// Chi tiết quiz: tiêu đề, bảng điểm, histogram, danh sách câu.
export function AnalyticsQuizSkeleton() {
  return (
    <div className={PAGE} role="status" aria-busy="true" aria-label="Đang tải">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-8 w-80 max-w-full sm:h-9" />
        <Skeleton className="h-4 w-64" />
      </div>
      <ScorecardSkeleton stats={4} />
      <Skeleton className="h-72 w-full rounded-xl" />
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-40 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}
