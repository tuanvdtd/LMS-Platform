import { Skeleton } from '@/components/ui/skeleton';

export function PeriodSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Đang tải kỳ chi trả" className="flex flex-col gap-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-24 w-full rounded-2xl" />
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-5">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="flex items-center justify-between gap-4">
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminPayoutsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-8 w-64" />
      <div className="grid gap-6 xl:grid-cols-[11rem_minmax(0,1fr)]">
        <div className="flex gap-2 xl:flex-col">
          <Skeleton className="h-14 w-40 xl:w-full" />
          <Skeleton className="h-14 w-40 xl:w-full" />
        </div>
        <PeriodSkeleton />
      </div>
    </div>
  );
}

export function AdminPayoutDetailSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Đang tải khoản chi trả" className="flex flex-col gap-6">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-8 w-72 max-w-full" />
      <Skeleton className="h-28 w-full rounded-2xl" />
      <Skeleton className="h-40 w-full rounded-2xl" />
      <Skeleton className="h-96 w-full rounded-2xl" />
    </div>
  );
}
