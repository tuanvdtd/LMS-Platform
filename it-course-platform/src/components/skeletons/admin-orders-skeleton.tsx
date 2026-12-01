import { Skeleton } from '@/components/ui/skeleton';

export function AdminOrdersTableSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-9 w-full" />
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="grid grid-cols-[2fr_2fr_1fr_1fr] items-center gap-4">
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-52 max-w-full" />
          </div>
          <Skeleton className="h-4 w-56 max-w-full" />
          <Skeleton className="ml-auto h-4 w-20" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function AdminOrdersSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Đang tải đơn hàng" className="flex flex-col gap-6">
      <Skeleton className="h-8 w-60" />
      <section className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
        <Skeleton className="h-8 w-72" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-8 w-24" />
        </div>
        <AdminOrdersTableSkeleton />
      </section>
    </div>
  );
}

export function AdminOrderDetailSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Đang tải chi tiết đơn hàng" className="flex flex-col gap-6">
      <Skeleton className="h-4 w-24" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
          <Skeleton className="h-5 w-32" />
          {Array.from({ length: 2 }, (_, i) => (
            <div key={i} className="flex flex-col gap-2 border-t pt-4">
              <Skeleton className="h-5 w-72 max-w-full" />
              <Skeleton className="h-4 w-56" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-9 w-40" />
            </div>
          ))}
        </section>
        <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-52" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-2 h-px w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </section>
      </div>
    </div>
  );
}
