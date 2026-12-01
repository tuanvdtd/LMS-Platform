import { Skeleton } from '@/components/ui/skeleton';

// Khớp CatalogCourseCard: dưới sm là hàng ngang (ảnh nhỏ trái; tên, giảng viên, đánh giá, giá);
// từ sm là thẻ dọc (ảnh 16:9, tên 2 dòng, giảng viên, đánh giá, dòng dữ kiện, chân giá + mũi tên).
export function CourseCardSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden rounded-xl border bg-card p-3 sm:flex-col sm:gap-0 sm:p-0">
      <Skeleton className="aspect-video w-28 shrink-0 self-start rounded-md sm:w-full sm:rounded-none" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:gap-2.5 sm:p-4">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-full sm:h-5" />
          <Skeleton className="h-4 w-2/3 sm:h-5" />
          <Skeleton className="h-3.5 w-1/2 sm:h-4" />
        </div>
        <Skeleton className="h-4 w-20" />
        <Skeleton className="hidden h-3.5 w-3/4 sm:block" />
        <div className="flex items-center justify-between sm:border-t sm:pt-3">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="hidden size-4 sm:block" />
        </div>
      </div>
    </div>
  );
}

// Khớp CourseListRow: ảnh trái, tên, phụ đề, giảng viên, dữ kiện; giá + mũi tên bên phải từ sm.
export function CourseListRowSkeleton() {
  return (
    <div className="flex gap-3 rounded-xl border bg-card p-3 sm:gap-5 sm:p-4">
      <Skeleton className="aspect-video w-28 shrink-0 self-start rounded-md sm:w-48 sm:rounded-lg lg:w-56" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Skeleton className="h-4 w-3/4 sm:h-6" />
        <Skeleton className="hidden h-4 w-full sm:block" />
        <Skeleton className="h-3.5 w-1/3 sm:h-4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-5 w-20 sm:hidden" />
      </div>
      <div className="hidden shrink-0 flex-col items-end justify-between sm:flex">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="size-4" />
      </div>
    </div>
  );
}
