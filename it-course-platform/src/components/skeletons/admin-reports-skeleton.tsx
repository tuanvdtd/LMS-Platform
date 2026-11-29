import { Skeleton } from '@/components/ui/skeleton';

export function AdminReportsTableSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-9 w-full" />
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="grid grid-cols-[3fr_2fr_0.7fr_1fr] items-center gap-4">
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-64 max-w-full" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-4 w-36" />
          <Skeleton className="ml-auto h-4 w-8" />
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}

export function AdminReportsSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Đang tải báo cáo vi phạm" className="flex flex-col gap-6">
      <Skeleton className="h-8 w-52" />
      <section className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
        <Skeleton className="h-8 w-56" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-8 w-28" />
        </div>
        <AdminReportsTableSkeleton />
      </section>
    </div>
  );
}

export function AdminReportDetailSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Đang tải chi tiết báo cáo" className="flex flex-col gap-6">
      <Skeleton className="h-7 w-32" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
            <Skeleton className="h-5 w-40" />
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-56" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </section>
          <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-72 max-w-full" />
            <Skeleton className="h-4 w-60 max-w-full" />
          </section>
        </div>
        <section className="flex flex-col gap-3 rounded-xl border bg-card p-5 lg:order-last">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-28" />
          <div className="mt-2 flex flex-col gap-2 border-t pt-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
          <Skeleton className="mt-2 h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </section>
      </div>
    </div>
  );
}
