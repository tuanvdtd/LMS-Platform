import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="flex-1 overflow-y-auto p-6" role="status" aria-busy="true" aria-label="Đang tải">
      <div className="flex max-w-2xl flex-col gap-6">
        <Skeleton className="h-8 w-56" />
        <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-full" />
          </div>
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    </div>
  );
}
