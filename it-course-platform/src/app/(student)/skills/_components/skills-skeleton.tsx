import { Skeleton } from '@/components/ui/skeleton';

// Khớp bố cục /skills: dùng chung cho loading.tsx và trạng thái tải của SkillsView, để trang không nhảy bố cục.
export function SkillsSkeleton() {
  return (
    <div className="mx-auto flex max-w-screen-xl flex-col gap-8 px-4 py-8" aria-busy="true">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <div className="flex gap-6 md:ml-auto">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-12 w-14" />)}
        </div>
      </div>
      <Skeleton className="h-48 w-full rounded-xl sm:h-[90px]" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-7 w-72 max-w-full" />
        <Skeleton className="h-38 w-full rounded-xl" />
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-7 w-52" />
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <div className="flex gap-2">
            {['w-32', 'w-18', 'w-20'].map((w) => <Skeleton key={w} className={`h-7 ${w}`} />)}
          </div>
          <Skeleton className="h-8 w-full sm:w-64" />
        </div>
        <div className="overflow-hidden rounded-xl border">
          <div className="h-10 border-b bg-muted" />
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="flex h-40 items-center gap-6 border-b px-4 last:border-0 lg:h-[113px]">
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-7 w-36 max-lg:hidden" />
              <Skeleton className="h-16 w-2/5 max-lg:hidden" />
              <Skeleton className="h-11 w-24 sm:h-9" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
