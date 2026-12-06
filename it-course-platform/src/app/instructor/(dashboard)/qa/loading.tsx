import { QaListSkeleton } from '@/components/skeletons/qa-list-skeleton';
import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="flex-1 space-y-5 overflow-y-auto p-6" role="status" aria-busy="true" aria-label="Đang tải">
      <div className="flex flex-wrap items-center gap-3">
        <Skeleton className="mr-auto h-8 w-32" />
        <Skeleton className="h-11 w-full sm:w-64" />
        <Skeleton className="h-11 w-32" />
        <Skeleton className="h-11 w-20" />
      </div>
      <QaListSkeleton />
    </div>
  );
}
