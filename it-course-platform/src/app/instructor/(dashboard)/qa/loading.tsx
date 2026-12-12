import { PAGE } from '@/components/layout/instructor-page';
import { QaListSkeleton } from '@/components/skeletons/qa-list-skeleton';
import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className={PAGE} role="status" aria-busy="true" aria-label="Đang tải">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <Skeleton className="h-8 w-32 sm:h-9" />
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <Skeleton className="h-11 w-full sm:w-64" />
          <Skeleton className="h-11 w-32" />
          <Skeleton className="h-11 w-20" />
        </div>
      </div>
      <QaListSkeleton />
    </div>
  );
}
