import { Skeleton } from '@/components/ui/skeleton';

export function ScorecardSkeleton({ stats }: { stats: number }) {
  return (
    <div className="grid overflow-hidden rounded-xl border bg-card shadow-sm lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="flex flex-col gap-2 p-5 sm:p-6">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-28" />
        <div className="mt-3 flex flex-col gap-2 border-t pt-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-px border-t bg-border lg:flex lg:flex-col lg:gap-0 lg:divide-y lg:border-t-0 lg:border-l lg:bg-transparent [&>:last-child:nth-child(odd)]:col-span-2">
        {Array.from({ length: stats }, (_, i) => (
          <div key={i} className="flex flex-col gap-2 bg-card px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:py-4">
            <Skeleton className="h-4 w-24 lg:w-40" />
            <Skeleton className="h-6 w-12 lg:w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}
