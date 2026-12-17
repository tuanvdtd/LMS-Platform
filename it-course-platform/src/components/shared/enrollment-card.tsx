import Link from 'next/link';
import { ArrowRight, Award, CircleCheck } from 'lucide-react';
import { CourseThumb } from '@/components/shared/course-thumb';
import { Badge } from '@/components/ui/badge';
import { fmtDate } from '@/lib/date';
import { timeAgo } from '@/lib/time-ago';
import type { MyEnrollment } from '@/types/checkout';

const Num = ({ children }: { children: React.ReactNode }) => (
  <span className="font-mono font-semibold text-foreground tabular-nums">{children}</span>
);

// Thẻ khoá đã ghi danh ("Học tập của tôi", "Tiếp tục học"): trạng thái học là nội dung chính.
// Cả thẻ bấm vào trang học qua ::after của link tiêu đề; link chứng chỉ nằm nổi trên lớp đó.
export function EnrollmentCard({ enrollment: e }: { enrollment: MyEnrollment }) {
  const pct = Math.round(Number(e.progressPct));
  const done = e.completedAt !== null;
  const cta = done ? 'Ôn lại' : pct > 0 ? 'Tiếp tục học' : 'Bắt đầu học';

  return (
    <li className="group card-interactive flex gap-4 p-3 has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring/50 sm:p-4">
      <CourseThumb src={e.course.thumbnailUrl} size="md" className="max-sm:w-20" />
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="flex flex-col gap-0.5">
          <Link
            href={`/learn/${e.course.slug}`}
            className="line-clamp-2 leading-snug font-bold text-foreground outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"
          >
            {e.course.title}
            <span className="sr-only"> — {cta}</span>
          </Link>
          <p className="truncate text-xs text-muted-foreground">{e.course.instructor.name}</p>
        </div>

        {done ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Badge variant="success"><CircleCheck data-icon="inline-start" />Đã hoàn thành</Badge>
            <span className="text-xs text-muted-foreground">ngày {fmtDate(e.completedAt!)}</span>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
              <span>
                <span className="font-mono text-sm font-semibold text-foreground tabular-nums">{pct}%</span>
                {e.itemsTotal > 0 && <> · Bài <Num>{e.itemsDone}</Num>/<Num>{e.itemsTotal}</Num></>}
              </span>
              <span>{pct > 0 && e.lastAccessedAt ? `Học ${timeAgo(e.lastAccessedAt).toLowerCase()}` : 'Chưa học bài nào'}</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Đã học ${pct}%`}
              className="h-2 overflow-hidden rounded-full bg-secondary dark:bg-border"
            >
              <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3">
          {done && e.certificateSerial ? (
            <Link
              href={`/verify/${e.certificateSerial}`}
              className="relative z-10 flex items-center gap-1 rounded-sm text-sm font-semibold text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Award className="size-4 text-brand-accent-strong" aria-hidden />
              Xem chứng chỉ
            </Link>
          ) : (
            !done && e.nextItemTitle && <p className="truncate text-xs text-muted-foreground max-sm:hidden">Tiếp: {e.nextItemTitle}</p>
          )}
          <span className="ml-auto flex shrink-0 items-center gap-1 text-sm font-semibold whitespace-nowrap text-primary" aria-hidden>
            {cta}
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </span>
        </div>
      </div>
    </li>
  );
}
