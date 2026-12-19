import Link from 'next/link';
import { Play } from 'lucide-react';
import { CourseThumb } from '@/components/shared/course-thumb';
import { Skeleton } from '@/components/ui/skeleton';
import type { MyEnrollment } from '@/types/checkout';

// Thẻ học tiếp: bài sẽ mở là nội dung chính, tên khoá là phụ.
export function LessonCard({ enrollment: e }: { enrollment: MyEnrollment }) {
  const pct = Math.round(Number(e.progressPct));
  return (
    <Link href={`/learn/${e.course.slug}`} className="card-interactive flex h-full gap-4 p-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <span className="relative w-28 shrink-0 self-start sm:w-32">
        <CourseThumb src={e.course.thumbnailUrl} className="rounded-lg" sizes="128px" />
        <span className="absolute right-1.5 bottom-1.5 grid size-7 place-items-center rounded-full bg-white text-slate-900 shadow-md" aria-hidden>
          <Play className="size-3 fill-current" />
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-xs text-muted-foreground">{e.course.title}</span>
        <span className="mt-0.5 line-clamp-2 min-h-[2lh] text-sm leading-snug font-bold text-foreground">{e.nextItemTitle ?? e.course.title}</span>
        <span className="mt-auto flex items-center gap-2 pt-2">
          <span role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Đã học ${pct}%`} className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary dark:bg-border">
            <span className="block h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
          </span>
          <span className="font-mono text-xs font-semibold text-foreground" aria-hidden>{pct}%</span>
        </span>
      </span>
    </Link>
  );
}

export function LessonCardSkeleton() {
  return (
    <div className="flex gap-4 rounded-xl border bg-card p-3">
      <Skeleton className="aspect-video w-28 shrink-0 self-start rounded-lg sm:w-32" />
      <div className="flex min-w-0 flex-1 flex-col">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="mt-0.5 h-9.5 w-full" />
        <div className="pt-2"><Skeleton className="h-4 w-full" /></div>
      </div>
    </div>
  );
}
