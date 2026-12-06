import { Skeleton } from '@/components/ui/skeleton';

// Khung chờ trang chủ khách: cùng hình hero ink (chữ trái, chỗ Lumi + thẻ ví dụ phải) và section "nỗi đau"
// (cảnh minh hoạ 4:3 + 3 hàng kẻ mảnh) để không nhảy layout.
export function GuestHomeSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Đang tải">
      <section className="bg-ink">
        <div className="mx-auto grid w-full max-w-screen-xl grid-cols-1 items-center gap-12 px-4 py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-col gap-3">
              <Skeleton className="h-10 w-full max-w-lg bg-ink-hover md:h-12" />
              <Skeleton className="h-10 w-2/3 max-w-sm bg-ink-hover md:h-12" />
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-5 w-full max-w-xl bg-ink-hover" />
              <Skeleton className="h-5 w-4/5 max-w-lg bg-ink-hover" />
            </div>
            <div className="flex gap-3">
              <Skeleton className="h-11 w-40 bg-ink-hover" />
              <Skeleton className="h-11 w-48 bg-ink-hover" />
            </div>
            <Skeleton className="h-5 w-72 max-w-full bg-ink-hover" />
          </div>
          <div className="mx-auto mt-4 w-full max-w-md lg:mt-0 lg:mr-0">
            <div className="size-44 sm:size-52 lg:-mt-16 lg:size-60" />
            <div className="rounded-2xl border border-ink-border bg-card p-6">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="mt-2 h-4 w-1/3" />
              <div className="mt-5 grid gap-1">
                {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-9 w-full rounded-lg" />)}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="bg-background">
        <div className="mx-auto grid w-full max-w-screen-xl items-center gap-12 px-4 py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:py-24">
          <Skeleton className="order-2 aspect-[4/3] w-full rounded-[28px] lg:order-1" />
          <div className="order-1 lg:order-2">
            <Skeleton className="h-9 w-full max-w-md" />
            <Skeleton className="mt-3 h-6 w-4/5 max-w-lg" />
            <div className="mt-8 divide-y border-y">
              {Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="py-5">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="mt-3 h-5 w-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
