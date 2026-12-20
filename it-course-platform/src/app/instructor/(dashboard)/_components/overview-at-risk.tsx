// src/app/instructor/(dashboard)/_components/overview-at-risk.tsx
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { MessageButton } from '@/components/messages/message-button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { buttonVariants } from '@/components/ui/button';
import { fmtNum, fmtPct } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import type { AtRiskRow, InstructorOverview } from '@/types/analytics';
import { initials } from '@/lib/initials';

function Row({ s }: { s: AtRiskRow }) {
  return (
    <li className="flex items-start gap-3 py-3">
      <Avatar className="size-9">
        {s.image && <AvatarImage src={s.image} alt="" />}
        <AvatarFallback>{initials(s.name)}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-sm font-semibold text-foreground">{s.name}</p>
        <p className="truncate text-xs text-muted-foreground">{s.courseTitle}</p>
        <p className="text-xs text-foreground">
          <span className="font-semibold tabular-nums sm:hidden">Vắng {fmtNum(s.inactiveDays)} ngày · </span>
          Tiến độ {fmtPct(s.progressPct)}
        </p>
      </div>
      <p className="hidden shrink-0 pt-0.5 text-sm font-semibold whitespace-nowrap tabular-nums text-foreground sm:block">Vắng {fmtNum(s.inactiveDays)} ngày</p>
      <MessageButton userId={s.userId} basePath="/instructor/messages" canMessage={s.canMessage} size="sm" compact />
    </li>
  );
}

export function OverviewAtRisk({ data }: { data: InstructorOverview }) {
  const { count, rows } = data.highRisk;
  return (
    <section aria-labelledby="overview-risk" className="flex flex-col gap-4">
      <div>
        <h2 id="overview-risk" className="text-lg font-bold text-foreground">
          Học viên nguy cơ cao
          {count > 0 && <span className="ml-2 font-semibold text-muted-foreground tabular-nums">{fmtNum(count)}</span>}
        </h2>
        {count > 0 && <p className="text-sm text-muted-foreground">Chưa vào học hơn 21 ngày, ưu tiên học viên mới vắng</p>}
      </div>
      {count === 0 ? (
        <p className="text-sm text-muted-foreground">Không có học viên nguy cơ cao</p>
      ) : (
        <div className="flex flex-col gap-3">
          <ul className="flex flex-col divide-y border-y">
            {rows.map((s) => (
              <Row key={s.userId} s={s} />
            ))}
          </ul>
          <Link href="/instructor/analytics/students?level=high" className={cn(buttonVariants({ variant: 'link', size: 'sm' }), 'h-auto self-start px-0')}>
            Xem tất cả {fmtNum(count)} người
            <ChevronRight data-icon="inline-end" />
          </Link>
        </div>
      )}
    </section>
  );
}
