import { PAGE, PageHeaderSkeleton } from '@/components/layout/instructor-page';
import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className={PAGE} role="status" aria-busy="true" aria-label="Đang tải">
      <PageHeaderSkeleton action />
      <Skeleton className="h-9 w-full" />
      <ul className="divide-y overflow-hidden rounded-xl border bg-card">
        {[46, 62, 38, 54, 30, 50, 42, 58].map((w, i) => (
          <li key={i} className="flex items-center gap-3 px-4 py-3">
            <Skeleton className="size-5 shrink-0 rounded" />
            <div className="h-3 flex-1">
              <Skeleton className="h-3 rounded-full" style={{ width: `${w}%` }} />
            </div>
            <Skeleton className="h-3 w-16 rounded-full" />
          </li>
        ))}
      </ul>
    </div>
  );
}
