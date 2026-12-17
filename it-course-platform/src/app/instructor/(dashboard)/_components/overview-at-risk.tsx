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

const GROUP_LABEL = {
  gone: 'Vắng từ 30 ngày',
  struggling: 'Vắng 2–4 tuần, học chậm hoặc quiz thấp',
} as const;

// "Chưa vào học" đã nằm ở cột ngày vắng nên dòng này chỉ còn tiến độ và các lý do khác.
function detail(s: AtRiskRow) {
  const lag = s.reasons.find((r) => r.code === 'lagging');
  const quiz = s.reasons.find((r) => r.code === 'low_quiz');
  return [
    `Tiến độ ${fmtPct(s.progressPct)}${lag ? `, người cùng đợt đạt ${fmtPct(lag.peerMedianPct)}` : ''}`,
    quiz && `Quiz lượt đầu ${fmtPct(quiz.avgFirstPct)}, thiếu ${fmtNum(quiz.gapPts)} điểm`,
  ]
    .filter(Boolean)
    .join(' · ');
}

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
          {detail(s)}
        </p>
      </div>
      <p className="hidden shrink-0 pt-0.5 text-sm font-semibold whitespace-nowrap tabular-nums text-foreground sm:block">Vắng {fmtNum(s.inactiveDays)} ngày</p>
      <MessageButton userId={s.userId} basePath="/instructor/messages" canMessage={s.canMessage} size="sm" compact />
    </li>
  );
}

// Nhóm đang tụt (còn kéo lại được) đứng trước; nhóm vắng từ 30 ngày thu gọn thành một dòng.
const ORDER = ['struggling', 'gone'] as const;

export function OverviewAtRisk({ data }: { data: InstructorOverview }) {
  const top = data.todo.highRisk.topCourse;
  const topHref = top && `/instructor/analytics/students?course=${top.id}&level=high`;
  const groups = ORDER.map((key) => data.atRiskGroups.find((g) => g.key === key)).filter((g): g is InstructorOverview['atRiskGroups'][number] => !!g && g.count > 0);
  return (
    <section aria-labelledby="overview-risk" className="flex flex-col gap-4">
      <h2 id="overview-risk" className="text-lg font-bold text-foreground">
        Học viên nguy cơ cao
        {data.todo.highRisk.count > 0 && <span className="ml-2 font-semibold text-muted-foreground tabular-nums">{fmtNum(data.todo.highRisk.count)}</span>}
      </h2>
      {data.todo.highRisk.count === 0 ? (
        <p className="text-sm text-muted-foreground">Không có học viên nguy cơ cao</p>
      ) : (
        <div className="flex flex-col gap-5">
          {groups.map((g) =>
            g.key === 'gone' ? (
              <p key={g.key} className="flex items-baseline justify-between gap-3 border-y py-3 text-sm">
                <span className="font-semibold text-foreground">{GROUP_LABEL.gone}</span>
                <span className="shrink-0 text-muted-foreground tabular-nums">{fmtNum(g.count)} người</span>
              </p>
            ) : (
              <section key={g.key} aria-labelledby={`risk-${g.key}`} className="flex flex-col gap-1">
                <h3 id={`risk-${g.key}`} className="flex items-baseline justify-between gap-3 text-sm font-semibold text-foreground">
                  {GROUP_LABEL[g.key]}
                  <span className="shrink-0 font-normal text-muted-foreground tabular-nums">{fmtNum(g.count)} người</span>
                </h3>
                <ul className="flex flex-col divide-y border-y">
                  {g.rows.map((s) => (
                    <Row key={`${s.userId}:${s.courseId}`} s={s} />
                  ))}
                </ul>
                {g.count > g.rows.length && (
                  <p className="pt-1 text-xs text-muted-foreground">và {fmtNum(g.count - g.rows.length)} người khác</p>
                )}
              </section>
            ),
          )}
          {top && topHref && (
            <Link href={topHref} className={cn(buttonVariants({ variant: 'link', size: 'sm' }), 'h-auto min-w-0 justify-start px-0')} title={top.title}>
              <span className="truncate">
                Xem {fmtNum(top.count)} người ở khoá {top.title}
              </span>
              <ChevronRight data-icon="inline-end" />
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
