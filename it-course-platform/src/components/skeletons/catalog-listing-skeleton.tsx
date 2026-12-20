import { Skeleton } from '@/components/ui/skeleton';
import { CourseListRowSkeleton } from '@/components/skeletons/course-card-skeleton';
import { cn } from '@/lib/utils';

// Khớp khu kết quả của CatalogListing: tiêu đề + sắp xếp, cột bộ lọc (lg), danh sách hàng khoá học.
export function CatalogResultsSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Đang tải khoá học">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Skeleton className="h-8 w-72 max-w-full" />
        <div className="flex justify-between gap-2 max-lg:w-full">
          <Skeleton className="h-11 w-24 lg:hidden" />
          <Skeleton className="h-11 w-48" />
        </div>
      </div>

      <div className="flex gap-8">
        <div className="hidden w-60 shrink-0 flex-col gap-6 self-start lg:flex">
          <Skeleton className="h-6 w-20" />
          {[3, 1, 1].map((rows, g) => (
            <div key={g} className="flex flex-col gap-2">
              <Skeleton className="h-5 w-24" />
              {Array.from({ length: rows }, (_, i) => (
                <Skeleton key={i} className="h-9 w-full" />
              ))}
            </div>
          ))}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {Array.from({ length: 5 }, (_, i) => (
            <CourseListRowSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

// Fallback cả trang: dải đầu (breadcrumb, tiêu đề, dòng số liệu) + tiêu đề section + khu kết quả.
export function CatalogListingSkeleton() {
  return (
    <div>
      <div className="bg-primary-soft">
        <div className="mx-auto flex max-w-screen-xl items-center justify-between gap-10 px-4 lg:min-h-64">
          <div className="flex min-w-0 flex-1 flex-col gap-3 py-6 md:py-8">
            <Skeleton className="h-5 w-64 max-w-full" />
            <Skeleton className="h-8 w-80 max-w-full md:h-11" />
            <Skeleton className="h-5 w-40" />
          </div>
          <div className="hidden w-[30rem] shrink-0 items-end self-end lg:flex" aria-hidden>
            {['h-24', 'h-38', 'h-52'].map((h, i) => (
              <Skeleton key={h} className={cn('flex-1 rounded-none rounded-tl-2xl', i === 2 && 'rounded-tr-2xl', h)} />
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-screen-xl px-4 py-8 md:py-10">
        <CatalogResultsSkeleton />
      </div>
    </div>
  );
}
