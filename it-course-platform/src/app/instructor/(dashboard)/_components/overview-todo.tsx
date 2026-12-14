// src/app/instructor/(dashboard)/_components/overview-todo.tsx
import { ChevronRight, Mail, MessageSquareText, MessageSquareWarning, TrendingDown, TriangleAlert } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { fmtNum } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import type { InstructorOverview } from '@/types/analytics';

export type TodoItem = { key: string; icon: LucideIcon; tone: string; label: string; sub?: string; cta: string; href: string };

export function todoItems(todo: InstructorOverview['todo']): TodoItem[] {
  const { rejectedCourses: rej, unansweredQuestions: q, toNudge: risk } = todo;
  const all: (TodoItem | false)[] = [
    rej.count > 0 && {
      key: 'rejected', icon: TriangleAlert, tone: 'text-danger', label: `${fmtNum(rej.count)} khoá bị từ chối`,
      sub: rej.firstTitle ? `"${rej.firstTitle}" cần chỉnh sửa` : undefined, cta: 'Sửa khoá', href: '/instructor/courses',
    },
    q.count > 0 && {
      key: 'qa', icon: MessageSquareText, tone: 'text-primary', label: `${fmtNum(q.count)} câu hỏi chưa trả lời`,
      sub: q.oldestDays !== null ? `Câu cũ nhất ${q.oldestDays} ngày trước` : undefined, cta: 'Trả lời', href: '/instructor/qa',
    },
    risk.count > 0 && {
      key: 'risk', icon: TrendingDown, tone: 'text-warning', label: `${fmtNum(risk.count)} học viên mới vào nhóm nguy cơ cao`,
      sub: 'Trong 7 ngày qua, chưa được nhắc', cta: 'Nhắc học',
      href: `/instructor/analytics/students?${risk.topCourseId ? `course=${risk.topCourseId}&` : ''}level=high`,
    },
    todo.lowReviews > 0 && {
      key: 'reviews', icon: MessageSquareWarning, tone: 'text-warning', label: `${fmtNum(todo.lowReviews)} đánh giá 1–2 sao trong 30 ngày`,
      sub: 'Hỏi thăm học viên', cta: 'Xem', href: '#reviews',
    },
    todo.unreadMessages > 0 && {
      key: 'msg', icon: Mail, tone: 'text-muted-foreground', label: `${fmtNum(todo.unreadMessages)} tin nhắn chưa đọc`, cta: 'Đọc tin', href: '/instructor/messages',
    },
  ];
  return all.filter((x): x is TodoItem => !!x);
}

export function OverviewTodo({ items }: { items: TodoItem[] }) {
  return (
    <section aria-labelledby="overview-todo" className="flex flex-col gap-2">
      <h2 id="overview-todo" className="text-lg font-bold text-foreground">Việc cần làm</h2>
      <ul className="divide-y border-y">
        {items.map(({ key, icon: Icon, tone, label, sub, cta, href }) => (
          <li key={key} className="flex items-center gap-3 py-3">
            <Icon className={cn('size-4 shrink-0', tone)} aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
              <p className="font-semibold text-foreground">{label}</p>
              {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
            </div>
            <Link href={href} className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
              {cta} <ChevronRight data-icon="inline-end" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
