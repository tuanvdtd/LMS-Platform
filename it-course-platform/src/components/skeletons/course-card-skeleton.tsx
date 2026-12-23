import { Skeleton } from '@/components/ui/skeleton';

// Khớp CatalogCourseCard: ảnh, tên 2 dòng, mô tả 2 dòng, giảng viên + trình độ, đánh giá, giá + nút.
// Dưới sm ảnh nhỏ nằm cạnh tên, phần còn lại rộng hết thẻ.
export function CourseCardSkeleton() {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-3 overflow-hidden rounded-xl border bg-card p-3 sm:flex sm:flex-col sm:p-0">
      <Skeleton className="aspect-video w-full self-start rounded-md sm:rounded-none" />
      <div className="flex flex-col gap-1.5 sm:px-4 sm:pt-4">
        <Skeleton className="h-4 w-full sm:h-5" />
        <Skeleton className="h-4 w-2/3 sm:h-5" />
      </div>
      <div className="flex flex-col gap-2 pt-2.5 max-sm:col-span-2 sm:px-4 sm:pb-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
        <div className="flex justify-between pt-1">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3.5 w-20" />
        </div>
        <Skeleton className="h-3.5 w-28" />
        <div className="mt-1 flex items-center justify-between">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-9 w-28 max-sm:h-11" />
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
