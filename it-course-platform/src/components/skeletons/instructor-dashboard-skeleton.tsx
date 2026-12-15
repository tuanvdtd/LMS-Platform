import { PAGE } from '@/components/layout/instructor-page';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

// Khớp bố cục trang Tổng quan: lời chào, dải 4 số, việc cần làm, biểu đồ, 2 danh sách dưới.
export function InstructorDashboardSkeleton() {
  return (
    <div className={cn(PAGE, 'gap-8')} role="status" aria-busy="true" aria-label="Đang tải">
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-56 sm:h-9" />
          <Skeleton className="h-6 w-64" />
        </div>
        <Skeleton className="h-8 w-36" />
      </div>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex flex-col gap-2 bg-card p-4 sm:px-5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-3 w-36 max-w-full" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-32" />
        <div className="flex flex-col divide-y border-y">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 py-3">
              <Skeleton className="size-4" />
              <Skeleton className="h-5 w-80 max-w-full" />
              <Skeleton className="ml-auto h-8 w-20" />
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-60 w-full" />
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-6 w-52" />
          <div className="flex flex-col gap-1">
            <Skeleton className="h-5 w-40" />
            <div className="flex flex-col divide-y border-y">
              {Array.from({ length: 3 }, (_, j) => (
                <div key={j} className="flex items-start gap-3 py-3">
                  <Skeleton className="size-9 rounded-full" />
                  <div className="flex flex-1 flex-col gap-1.5">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-3 w-56 max-w-full" />
                    <Skeleton className="h-3 w-44 max-w-full" />
                  </div>
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-8 w-20" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-6 w-28" />
          <div className="flex flex-col gap-2">
            {Array.from({ length: 5 }, (_, j) => (
              <Skeleton key={j} className="h-3 w-full" />
            ))}
          </div>
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}
