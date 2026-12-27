import { Skeleton } from '@/components/ui/skeleton';

// Khớp bố cục /blog: tiêu đề + ô tìm, chủ đề (màn hẹp), tab, luồng bài (chữ trái, ảnh nhỏ phải), cột phải.
function FeedPostSkeleton() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_6.5rem] gap-x-4 py-5 sm:grid-cols-[minmax(0,1fr)_11.5rem] sm:gap-x-6">
      <div className="col-span-2 flex items-center gap-1.5">
        <Skeleton className="size-6 rounded-full" />
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="mt-2.5 flex flex-col gap-2">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-3/5" />
      </div>
      <Skeleton className="col-start-2 mt-2.5 aspect-video self-start rounded-lg sm:row-span-3" />
      <div className="col-span-2 mt-3 flex flex-col gap-2 sm:col-span-1 sm:col-start-1">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
      <div className="col-span-2 mt-3 flex h-7 items-center justify-between sm:col-span-1 sm:col-start-1">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-28" />
      </div>
    </div>
  );
}

export function BlogSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải bài viết"
      className="mx-auto grid max-w-5xl gap-12 px-4 pt-8 pb-20 lg:grid-cols-[minmax(0,42rem)_17rem] lg:justify-between"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-4 sm:gap-6">
          <Skeleton className="h-8 w-22" />
          <Skeleton className="h-9 flex-1 max-sm:h-11" />
        </div>
        <div className="mt-4 flex gap-2 overflow-hidden pb-1 lg:hidden">
          {['w-14', 'w-28', 'w-16', 'w-20', 'w-16', 'w-24'].map((w, i) => (
            <Skeleton key={i} className={`h-8 shrink-0 rounded-full ${w}`} />
          ))}
        </div>
        <div className="mt-3 flex gap-6 border-b py-2.5">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-16" />
        </div>
        <div className="divide-y">
          {Array.from({ length: 4 }, (_, i) => (
            <FeedPostSkeleton key={i} />
          ))}
        </div>
      </div>
      <div className="hidden flex-col lg:flex lg:pt-2">
        <Skeleton className="h-4 w-16" />
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-3">
          {['w-10', 'w-24', 'w-12', 'w-14', 'w-12', 'w-16', 'w-16', 'w-20'].map((w, i) => (
            <Skeleton key={i} className={`h-5 ${w}`} />
          ))}
        </div>
        <Skeleton className="mt-9 h-4 w-14" />
        <Skeleton className="mt-4 h-6 w-full" />
      </div>
    </div>
  );
}
