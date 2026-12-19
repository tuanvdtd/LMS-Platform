import { Skeleton } from '@/components/ui/skeleton';

// Khớp bố cục CourseDetailView: hero tối, card mua phủ lên hero bên phải (bìa, ô thông số, giá + nút),
// cột trái gồm mục lục, "Bạn sẽ học được", "Có hợp với bạn?", nội dung khoá học.
export function CourseDetailSkeleton() {
  return (
    <div className="relative min-h-screen bg-background" role="status" aria-busy="true" aria-label="Đang tải khoá học">
      <div className="bg-ink">
        <div className="mx-auto flex max-w-screen-xl flex-col gap-3 px-4 py-8 lg:py-10 lg:pr-[408px]">
          <Skeleton className="h-6 w-48 bg-white/15" />
          <Skeleton className="h-8 w-3/4 bg-white/15 md:h-11" />
          <Skeleton className="h-6 w-2/3 bg-white/15" />
          <Skeleton className="h-6 w-56 bg-white/15" />
          <Skeleton className="h-6 w-96 max-w-full bg-white/15" />
        </div>
      </div>

      <div className="px-4 pt-6 lg:absolute lg:inset-0 lg:p-0">
        <div className="mx-auto flex max-w-screen-xl justify-end lg:px-4 lg:pt-10">
          <div className="w-full overflow-hidden rounded-2xl border bg-card shadow-lg lg:w-[360px]">
            <Skeleton className="aspect-video w-full rounded-none" />
            <div className="grid grid-cols-3 divide-x border-b">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex flex-col items-center gap-1.5 py-3.5">
                  <Skeleton className="size-5" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-3 w-14" />
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-3 p-5">
              <div className="flex gap-3">
                <Skeleton className="h-11 w-32" />
                <Skeleton className="h-11 flex-1" />
              </div>
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-4 w-40" />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-screen-xl px-4 pb-12 lg:pr-[408px]">
        <div className="flex h-12 items-center gap-6 overflow-hidden border-b">
          {[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-4 w-24 shrink-0" />)}
        </div>
        <div className="flex flex-col gap-12 pt-8">
          <div>
            <Skeleton className="mb-4 h-7 w-44" />
            <div className="grid gap-x-8 gap-y-3 md:grid-cols-2">
              {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          </div>
          <Skeleton className="h-80 w-full rounded-2xl" />
          <div>
            <Skeleton className="mb-4 h-7 w-48" />
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
