import { Skeleton } from '@/components/ui/skeleton';

export function GuestHomeSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Đang tải">
      <section
        data-hero
        className="on-blue -mt-(--header-h) min-h-[max(48.75rem,100svh)] bg-background pt-(--header-h) min-[1000px]:min-h-[max(37.5rem,100svh)]"
      >
        <div className="guest-gutter">
          <div className="pt-1 min-[1000px]:max-w-[min(42vw,43.75rem)] min-[1000px]:pt-[clamp(0.625rem,3.4vw,4.75rem)]">
            {['w-3/5', 'w-4/5', 'w-11/12'].map((w) => (
              <div key={w} className="flex h-[clamp(2.8rem,13vw,5.88rem)] items-center min-[1000px]:h-[clamp(2.66rem,5.94vw,6.72rem)]">
                <Skeleton className={`h-3/4 ${w}`} />
              </div>
            ))}
            <Skeleton className="mt-5 h-5 w-full max-w-[27.5rem]" />
            <Skeleton className="mt-2 h-5 w-4/5 max-w-[22rem]" />
            <div className="mt-6 flex gap-3">
              <Skeleton className="h-14 w-48" />
              <Skeleton className="h-14 w-44" />
            </div>
          </div>
        </div>
      </section>
      <section className="pt-[clamp(4rem,8vw,7.5rem)]">
        <div className="guest-gutter flex flex-wrap items-end justify-between gap-x-16 gap-y-4">
          <Skeleton className="h-24 w-full max-w-xl" />
          <Skeleton className="h-20 w-full max-w-[26.25rem]" />
        </div>
        <div className="mt-11 grid gap-0.5">
          <Skeleton className="h-31 w-[82%] rounded-none" />
          <Skeleton className="h-31 w-[64%] rounded-none" />
          <Skeleton className="h-49 w-full rounded-none" />
        </div>
      </section>
    </div>
  );
}
