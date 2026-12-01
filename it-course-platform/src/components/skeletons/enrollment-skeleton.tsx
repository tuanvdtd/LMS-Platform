import { Skeleton } from '@/components/ui/skeleton';

// Khớp EnrollmentCard: ảnh trái; tên, giảng viên, dòng % + thanh tiến độ, chân "Tiếp tục học".
export function EnrollmentCardSkeleton() {
  return (
    <div className="flex gap-4 rounded-xl border bg-card p-3 sm:p-4">
      <Skeleton className="aspect-video w-20 shrink-0 self-start rounded-lg sm:w-40" />
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-2 w-full rounded-full" />
        <Skeleton className="ml-auto h-4 w-24" />
      </div>
    </div>
  );
}

// Khớp trang "Học tập của tôi": hàng tab rồi lưới 2 cột từ lg.
export function EnrollmentListSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Đang tải khoá học">
      <Skeleton className="h-8 w-64 rounded-lg" />
      <div className="grid grid-cols-1 gap-4 pt-4 lg:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => <EnrollmentCardSkeleton key={i} />)}
      </div>
    </div>
  );
}
