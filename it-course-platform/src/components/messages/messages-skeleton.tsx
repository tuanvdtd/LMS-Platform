// src/components/messages/messages-skeleton.tsx — Skeleton khớp layout trang tin nhắn (danh sách + khung chat).
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export function ConversationListSkeleton({ rows = 8, withCourse }: { rows?: number; withCourse?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5" role="status" aria-busy="true" aria-label="Đang tải danh sách">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-start gap-3 px-3 py-2.5">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-2 py-1">
            <Skeleton className="h-3.5 w-1/2" />
            {withCourse && <Skeleton className="h-3 w-3/5" />}
            <Skeleton className="h-3 w-4/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Dùng cả cho loading.tsx: trang nằm trong layout đã có sẵn cột danh sách.
export function ThreadSkeleton() {
  const rows = [false, false, true, true, false, true];
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col" role="status" aria-busy="true" aria-label="Đang tải cuộc trò chuyện">
      <div className="flex items-center gap-2 border-b bg-card px-3 py-2.5 sm:px-4">
        <Skeleton className="size-10 rounded-full" />
        <Skeleton className="h-4 w-36" />
      </div>
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-end gap-3 overflow-hidden px-3 py-4">
        {rows.map((mine, i) => (
          <Skeleton key={i} className={cn('h-10 rounded-2xl', mine ? 'self-end' : 'self-start')} style={{ width: `${30 + ((i * 17) % 30)}%` }} />
        ))}
      </div>
      <div className="border-t bg-card px-[max(0.75rem,calc((100%-48rem)/2))] py-3">
        <Skeleton className="h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}
