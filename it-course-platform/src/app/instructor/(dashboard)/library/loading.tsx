import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="flex-1 overflow-y-auto" role="status" aria-busy="true" aria-label="Đang tải">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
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
    </div>
  );
}
