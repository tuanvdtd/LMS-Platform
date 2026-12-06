import { Skeleton } from '@/components/ui/skeleton';

// Khớp khung trang quản lý khoá: thanh trên tối h-15, cột checklist 300px, vùng soạn 900px.
export function CourseManageSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-muted" role="status" aria-busy="true" aria-label="Đang tải">
      <div className="flex h-15 items-center gap-3.5 bg-ink pr-4 pl-3">
        <Skeleton className="h-5 w-20 bg-ink-hover" />
        <div className="h-6 w-px bg-ink-border" aria-hidden />
        <Skeleton className="h-5 w-56 bg-ink-hover" />
      </div>
      <div className="grid flex-1 md:grid-cols-[300px_minmax(0,1fr)]">
        <div className="hidden flex-col gap-4 border-r bg-background px-6 py-5 md:flex">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-2 w-full rounded-full" />
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
        <div className="px-4 pt-8 md:px-8">
          <div className="mx-auto flex max-w-[900px] flex-col gap-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96 max-w-full" />
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
