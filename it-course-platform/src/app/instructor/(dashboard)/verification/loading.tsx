import { Skeleton } from '@/components/ui/skeleton';
import { FlowSkeleton } from './_components/premium-flow';

export default function Loading() {
  return (
    <div className="flex-1 p-4 sm:p-6" role="status" aria-busy="true" aria-label="Đang tải">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-80 max-w-full" />
          <Skeleton className="h-4 w-full max-w-[60ch]" />
        </div>
        <FlowSkeleton />
      </div>
    </div>
  );
}
