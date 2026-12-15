'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, CalendarClock, Check, ChevronRight, CircleCheck, Hourglass, Percent, TriangleAlert } from 'lucide-react';
import { fmtDateTime } from '@/lib/date';
import { listCourseOptions } from '@/lib/api/instructor-courses';
import { buttonVariants } from '@/components/ui/button';
import { formatVnd, PAYOUT_MIN_VND } from '@/types/revenue';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { ApplicationView } from '@/types/instructor-application';
import type { CourseOption } from '@/types/instructor-course';
import { CreateCourseDialog } from '../../courses/_components/create-course-dialog';
import { ApplicationChecklist } from './application-checklist';

const SHELL = 'mx-auto flex w-full max-w-2xl flex-col gap-6 rounded-2xl border bg-card p-6 sm:p-8';

// Đã gửi → đang duyệt → kết quả. Mốc hiện tại tô nổi, mốc sau mờ.
export function PendingScreen({ view }: { view: ApplicationView }) {
  const sent = view.submittedAt ? fmtDateTime(view.submittedAt) : null;
  const steps = [
    { title: 'Đã gửi đơn', sub: sent ?? '', state: 'done' },
    { title: 'Aolumi đang duyệt', sub: 'Khoảng 2 ngày làm việc', state: 'current' },
    { title: 'Nhận kết quả', sub: 'Qua email và thông báo trên Aolumi', state: 'todo' },
  ] as const;
  return (
    <section aria-labelledby="pending-title" className={SHELL}>
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-warning-soft text-warning">
          <Hourglass className="size-6" aria-hidden />
        </span>
        <div className="flex flex-col gap-1">
          <h1 id="pending-title" className="text-2xl font-extrabold text-balance">
            Đơn đang chờ duyệt
          </h1>
          <p className="text-sm text-muted-foreground text-pretty">
            Trong lúc chờ, bạn vẫn tạo và xuất bản khoá miễn phí. Trang này tự cập nhật khi có kết quả.
          </p>
        </div>
      </div>

      <ol className="flex flex-col">
        {steps.map((s, i) => (
          <li key={s.title} className="relative flex gap-3 pb-5 last:pb-0">
            {i < steps.length - 1 && <span className="absolute top-7 bottom-1 left-3 w-px bg-border" aria-hidden />}
            <span
              className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-full border-2',
                s.state === 'done' && 'border-success bg-success text-success-foreground',
                s.state === 'current' && 'border-warning bg-warning-soft',
                s.state === 'todo' && 'border-border bg-background',
              )}
            >
              {s.state === 'done' && <Check className="size-3.5" aria-hidden />}
              {s.state === 'current' && <span className="size-2 rounded-full bg-warning" aria-hidden />}
            </span>
            <div className="flex flex-col">
              <span className={cn('text-sm font-semibold', s.state === 'todo' && 'text-muted-foreground')}>
                {s.title}
                {s.state === 'current' && <span className="sr-only"> (bước hiện tại)</span>}
              </span>
              {s.sub && <span className="text-sm text-muted-foreground">{s.sub}</span>}
            </div>
          </li>
        ))}
      </ol>

      <Separator />
      <div className="flex flex-col gap-4">
        <h2 className="font-bold">Đơn bạn đã gửi</h2>
        <ApplicationChecklist view={view} compact />
      </div>

      <Link href="/instructor/courses" className={cn(buttonVariants({ variant: 'outline' }), 'w-fit')}>
        Về khoá học của tôi
      </Link>
    </section>
  );
}

const SHOWN = 3;

// Giá chỉ đổi được khi khoá đang nháp và chưa từng xuất bản.
function PriceNext() {
  const [courses, setCourses] = useState<CourseOption[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    listCourseOptions().then(setCourses, () => setFailed(true));
  }, []);

  if (failed) {
    return (
      <Link href="/instructor/courses" className={cn(buttonVariants(), 'w-fit')}>
        Đặt giá cho khoá học
      </Link>
    );
  }
  if (!courses) {
    return (
      <div className="flex flex-col gap-2" aria-busy>
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
      </div>
    );
  }

  const open = courses.filter((c) => c.status === 'draft' && !c.publishedAt);
  const hasPublished = courses.some((c) => c.publishedAt);
  const lockedNote = hasPublished && (
    <p className="text-sm text-muted-foreground">Khoá đã xuất bản giữ nguyên giá, vì giá được cố định từ lần xuất bản đầu tiên.</p>
  );

  if (open.length === 0) {
    const selling = courses.filter((c) => c.status === 'published').length;
    return (
      <div className="flex flex-col items-start gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-foreground/85">
            {selling > 0
              ? `Bạn có ${selling} khoá đang bán. Muốn bán thêm, hãy tạo khoá mới và đặt giá trước khi gửi duyệt.`
              : 'Bạn chưa có khoá nào đang soạn. Tạo khoá mới rồi đặt giá trước khi gửi duyệt.'}
          </p>
          {lockedNote}
        </div>
        <CreateCourseDialog />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold">Đặt giá cho khoá chưa xuất bản</h2>
      <ul className="divide-y border-y">
        {open.slice(0, SHOWN).map((c) => (
          <li key={c.id}>
            <Link
              href={`/instructor/courses/${c.id}/manage/pricing`}
              className="group flex min-h-11 items-center gap-3 rounded-sm py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="min-w-0 flex-1 truncate font-medium">{c.title}</span>
              <span className="flex shrink-0 items-center gap-0.5 font-semibold text-primary group-hover:underline underline-offset-4">
                Đặt giá
                <ChevronRight className="size-4" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {open.length > SHOWN && (
        <Link href="/instructor/courses" className="w-fit text-sm font-medium text-primary underline-offset-4 hover:underline">
          Xem tất cả khoá học
        </Link>
      )}
      {lockedNote}
    </div>
  );
}

export function ApprovedScreen({ view }: { view: ApplicationView }) {
  const head = (
    <div className="flex items-start gap-4">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
        <BadgeCheck className="size-6" aria-hidden />
      </span>
      <div className="flex flex-col gap-1">
        <h1 id="approved-title" className="text-2xl font-extrabold text-balance">
          Bạn là giảng viên cao cấp
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Từ giờ bạn đặt được giá trả phí cho khoá học và nhận {view.revenueSharePct}% doanh thu mỗi lượt bán.
        </p>
      </div>
    </div>
  );
  const identity = view.identity.name && (
    <p className="text-sm text-foreground/85">
      Danh tính đã xác minh: <span className="font-semibold text-foreground">{view.identity.name}</span>
    </p>
  );
  const next = view.payoutReady ? (
    <PriceNext />
  ) : (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-2 text-sm font-semibold text-warning">
        <TriangleAlert className="size-4 shrink-0" aria-hidden />
        Còn một bước: khai tài khoản nhận tiền để đặt được giá trả phí.
      </p>
      <Link href="/instructor/payout" className={cn(buttonVariants(), 'w-fit')}>
        Khai tài khoản nhận tiền
      </Link>
    </div>
  );
  const perks = [
    { icon: Percent, tone: 'text-primary', title: `Nhận ${view.revenueSharePct}%`, sub: 'Trên số tiền học viên thực trả, sau mã giảm giá' },
    {
      icon: CalendarClock,
      tone: 'text-primary',
      title: 'Chốt kỳ ngày 1 hằng tháng',
      sub: `Từ ${formatVnd(PAYOUT_MIN_VND)} mới chuyển khoản, dưới mức đó cộng dồn kỳ sau`,
    },
    view.payoutReady
      ? { icon: CircleCheck, tone: 'text-success', title: 'Đã khai tài khoản nhận tiền', sub: 'Doanh thu chuyển vào tài khoản này', href: true }
      : { icon: TriangleAlert, tone: 'text-warning', title: 'Chưa khai tài khoản nhận tiền', sub: 'Cần khai trước khi đặt giá trả phí' },
  ];
  return (
    <section aria-labelledby="approved-title" className="flex flex-col gap-6 rounded-2xl border bg-card p-6 sm:p-8">
      {head}
      {identity}
      <dl className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-3">
        {perks.map((x) => (
          <div key={x.title} className="flex gap-3 bg-card p-4">
            <x.icon className={cn('mt-0.5 size-5 shrink-0', x.tone)} aria-hidden />
            <div className="flex flex-col gap-1">
              <dt className="font-semibold">{x.title}</dt>
              <dd className="text-sm text-muted-foreground">{x.sub}</dd>
              {'href' in x && (
                <dd>
                  <Link href="/instructor/payout" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
                    Xem tài khoản
                  </Link>
                </dd>
              )}
            </div>
          </div>
        ))}
      </dl>
      <Separator />
      {next}
    </section>
  );
}
