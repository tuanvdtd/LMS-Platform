import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div data-workbench className="flex flex-col bg-card lg:h-[calc(100dvh-3.75rem)]" role="status" aria-busy="true" aria-label="Đang tải">
      <div className="flex flex-wrap items-center gap-3 border-b px-4 py-2.5">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-5 w-64 max-w-full" />
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-9 w-48 sm:ml-auto" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="flex flex-col lg:w-[42%] lg:border-r">
          <div className="flex h-12 items-center gap-6 border-b px-5">
            <Skeleton className="h-4 w-14" />
            <Skeleton className="h-4 w-28" />
          </div>
          <div className="flex h-11 items-center border-b px-7">
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
          <div className="flex flex-col gap-3 px-7 py-6 max-lg:h-100">
            {['w-full', 'w-5/6', 'w-11/12', 'w-2/3', 'w-full', 'w-3/4'].map((w, i) => (
              <Skeleton key={i} className={`h-4 ${w}`} />
            ))}
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col max-lg:border-t">
          <div className="flex h-12 items-center gap-6 border-b px-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="ml-auto h-4 w-16" />
          </div>
          <div className="flex flex-col gap-3 px-6 py-5 max-lg:h-96">
            {['w-24', 'w-48', 'w-72', 'w-40', 'w-80', 'w-64', 'w-56'].map((w, i) => (
              <Skeleton key={i} className={`h-4 max-w-full ${w}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
