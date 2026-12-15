import { PAGE, PageHeaderSkeleton } from '@/components/layout/instructor-page';
import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className={PAGE} role="status" aria-busy="true" aria-label="Đang tải">
      <PageHeaderSkeleton />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-full" />
          </div>
          <Skeleton className="h-32 w-full" />
        </div>
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    </div>
  );
}
