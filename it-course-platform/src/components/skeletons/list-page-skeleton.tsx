import { Skeleton } from '@/components/ui/skeleton';

// Trang danh sách dạng bảng (bài viết, khoá học): tiêu đề + nút tạo, hàng lọc + ô tìm, các dòng ảnh nhỏ + cột.
export function ListPageSkeleton({ label, thumbClass }: { label: string; thumbClass: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="flex flex-col gap-7">
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-5 w-80 max-w-full" />
        </div>
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-7 w-64" />
          <Skeleton className="hidden h-8 w-64 sm:block" />
        </div>
        <TableRowsSkeleton thumbClass={thumbClass} />
      </div>
    </div>
  );
}

// Các dòng bảng đang tải. Không tự mang role=status: nằm trong khung đã đánh dấu aria-busy.
export function TableRowsSkeleton({ thumbClass, rows = 6 }: { thumbClass: string; rows?: number }) {
  return (
    <div className="flex flex-col">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 border-b px-3 py-3">
          <Skeleton className={`${thumbClass} w-16 rounded-md`} />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3.5 w-40" />
          </div>
          <Skeleton className="hidden h-5 w-24 md:block" />
          <Skeleton className="hidden h-4 w-20 md:block" />
          <Skeleton className="hidden h-4 w-16 md:block" />
        </div>
      ))}
    </div>
  );
}
