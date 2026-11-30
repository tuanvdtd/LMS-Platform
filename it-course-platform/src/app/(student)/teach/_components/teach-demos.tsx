'use client';

import { useEffect, type ReactNode } from 'react';
import Image from 'next/image';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { BookOpen, Circle, CircleCheck, CirclePlay, Code2, FileQuestion, Hourglass, LoaderCircle } from 'lucide-react';
import { formatVnd } from '@/types/revenue';
import { cn } from '@/lib/utils';
import { couponPrice, ORDER_CODE, splitOf, type ShowcaseCourse } from './teach-data';
import { useSequence } from './teach-motion';

const ORDER = ORDER_CODE;
const EASE = 'ease-[cubic-bezier(0.16,1,0.3,1)]';

function Panel({ title, aside, children, note = 'Ví dụ' }: { title: string; aside?: ReactNode; children: ReactNode; note?: string }) {
  return (
    <figure className="rounded-2xl border bg-card p-5 shadow-lg sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 font-bold">{title}</p>
        {aside}
      </div>
      {children}
      <figcaption className="mt-4 text-xs text-muted-foreground">{note}</figcaption>
    </figure>
  );
}

const LESSONS = [
  { kind: 'Bài giảng 1.1', title: 'Cài đặt môi trường với Node.js và Vite', meta: '04:05', status: 'Đã xử lý', icon: CirclePlay, tone: 'bg-primary-soft text-primary' },
  { kind: 'Quiz 1.2', title: 'JSX và component', meta: '10 câu', status: 'Đã có câu hỏi', icon: FileQuestion, tone: 'bg-tertiary-soft text-tertiary' },
  { kind: 'Bài code 1.3', title: 'Gom nhóm công việc theo trạng thái', meta: '5 test', status: 'Đã kiểm lời giải', icon: Code2, tone: 'bg-brand-accent-soft text-brand-accent-strong' },
];

export function ChapterDemo() {
  const [ref, n] = useSequence(LESSONS.length, 200);
  return (
    <div ref={ref}>
      <Panel title="Chương 1 · Làm quen với React" aside={<span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">{n} bài</span>}>
        <ol className="mt-4 divide-y border-y">
          {LESSONS.map(({ kind, title, meta, status, icon: Icon, tone }, i) => {
            const on = n > i;
            return (
              <li
                key={kind}
                className={cn('flex items-center gap-3 py-3 transition-[opacity,translate] duration-500', EASE, on ? 'opacity-100' : 'translate-x-4 opacity-0')}
              >
                <span className={cn('grid size-9 shrink-0 place-items-center rounded-lg transition-[scale] duration-500', EASE, tone, on ? 'scale-100' : 'scale-50')}>
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-muted-foreground">{kind}</span>
                  <span className="block truncate text-sm font-semibold">{title}</span>
                </span>
                <span className="shrink-0 font-mono text-xs text-muted-foreground">{meta}</span>
                <span className="hidden shrink-0 items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success sm:inline-flex">
                  <CircleCheck className="size-3.5" aria-hidden />
                  {status}
                </span>
              </li>
            );
          })}
        </ol>
      </Panel>
    </div>
  );
}

const CHECKS = [
  '4 mục tiêu học tập, yêu cầu và đối tượng học viên',
  'Từ 5 bài giảng đã xuất bản, tổng 30 phút video',
  'Mô tả từ 200 từ, phụ đề, cấp độ',
  'Danh mục, chủ đề và ảnh bìa',
];

export function ChecklistDemo() {
  const [ref, n] = useSequence(CHECKS.length + 2, 260);
  const approved = n >= CHECKS.length + 2;
  return (
    <div ref={ref}>
      <Panel title="Checklist trước khi gửi duyệt">
        <ul className="mt-4 divide-y border-y">
          {CHECKS.map((c, i) => {
            const ok = n > i;
            return (
              <li key={c} className="flex items-start gap-3 py-3 text-sm">
                <span className="relative mt-0.5 size-4 shrink-0">
                  <Circle className={cn('absolute inset-0 size-4 text-muted-foreground transition-opacity duration-200', ok && 'opacity-0')} aria-hidden />
                  <CircleCheck className={cn('absolute inset-0 size-4 text-success transition-[opacity,scale] duration-400', EASE, ok ? 'scale-100 opacity-100' : 'scale-50 opacity-0')} aria-hidden />
                </span>
                <span className="sr-only">{ok ? 'Đạt: ' : 'Chưa: '}</span>
                {c}
              </li>
            );
          })}
        </ul>
        <p className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Trạng thái</span>
          {approved ? (
            <span key="ok" className="inline-flex animate-pop-in items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-0.5 font-semibold text-success motion-reduce:animate-none">
              <CircleCheck className="size-3.5" aria-hidden />
              Đã duyệt · Phát triển web
            </span>
          ) : (
            <span key="wait" className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-2.5 py-0.5 font-semibold text-warning">
              <Hourglass className="size-3.5" aria-hidden />
              Chờ duyệt · Phát triển web
            </span>
          )}
        </p>
      </Panel>
    </div>
  );
}

export function OrderDemo({ course }: { course: ShowcaseCourse }) {
  return (
    <Panel title="Đơn hàng">
      <div className="mt-4 flex gap-4 border-t pt-4">
        <span className="cover-placeholder relative grid aspect-video w-28 shrink-0 place-items-center overflow-hidden rounded-lg sm:w-36">
          {course.thumbnailUrl ? (
            <Image src={course.thumbnailUrl} alt="" fill unoptimized sizes="144px" className="object-cover" />
          ) : (
            <BookOpen className="size-6 text-primary/70" aria-hidden />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block leading-snug font-semibold text-pretty">{course.title}</span>
          {course.instructor && <span className="mt-0.5 block text-xs text-muted-foreground">{course.instructor}</span>}
          <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-bold">{formatVnd(course.price)}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success">
              <CircleCheck className="size-3.5" aria-hidden />
              Đã thanh toán
            </span>
          </span>
          <span className="mt-1 block text-xs text-muted-foreground">
            Đơn <span className="font-mono">{ORDER}</span> · 28/11/2026 · Stripe
          </span>
        </span>
      </div>
    </Panel>
  );
}

const TESTS = [
  ['danh sách rỗng', 8],
  ['một công việc', 9],
  ['ba trạng thái', 12],
  ['tên có dấu tiếng Việt', 11],
  ['10.000 công việc', 42],
] as const;

export function GraderDemo() {
  const [ref, n] = useSequence(TESTS.length, 300);
  const done = n >= TESTS.length;
  return (
    <div ref={ref}>
      <figure className="overflow-hidden rounded-2xl border border-ink-border bg-ink text-ink-foreground shadow-lg">
        <div className="h-0.5 bg-ink-hover">
          <div className={cn('h-full origin-left bg-ink-success transition-[scale] duration-300', EASE)} style={{ scale: `${n / TESTS.length} 1` }} />
        </div>
        <div className="flex items-center justify-between gap-3 border-b border-ink-border px-5 py-3 text-xs text-ink-muted">
          <span className="font-mono">gom-nhom.js</span>
          <span>
            Học viên của đơn <span className="font-mono">{ORDER}</span>
          </span>
        </div>
        <ol className="divide-y divide-ink-border/60 px-5 font-mono text-sm" aria-label="Kết quả từng test">
          {TESTS.map(([name, ms], i) => {
            const ok = i < n;
            return (
              <li key={name} className="flex items-center gap-3 py-2.5">
                <span className="w-14 shrink-0 text-ink-muted">Test {i + 1}</span>
                <span className="min-w-0 flex-1 truncate font-sans">{name}</span>
                {ok ? (
                  <span className="flex animate-pop-in items-center gap-1.5 text-ink-success motion-reduce:animate-none">
                    <CircleCheck className="size-4" aria-hidden />
                    <span className="sr-only">Đạt</span>
                    {ms} ms
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-ink-muted">
                    <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                    <span className="sr-only">Đang chấm</span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        <div className="m-3 mt-1 rounded-lg bg-ink-hover px-4 py-3 font-mono text-sm">
          {done ? (
            <span className="flex animate-pop-in items-center gap-2 motion-reduce:animate-none">
              <CircleCheck className="size-4 text-ink-success" aria-hidden />
              <span className="font-semibold text-ink-success">Accepted</span>
              <span className="text-ink-foreground/80">· 5/5 test · 42 ms</span>
            </span>
          ) : (
            <span className="flex items-center gap-2 text-ink-muted">
              <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
              Đang chấm {n}/{TESTS.length}…
            </span>
          )}
        </div>
        <figcaption className="px-5 pb-4 text-xs text-ink-muted">Ví dụ</figcaption>
      </figure>
    </div>
  );
}

function CountUp({ to, run }: { to: number; run: boolean }) {
  const v = useMotionValue(to);
  const text = useTransform(v, (x) => formatVnd(Math.round(x)));
  useEffect(() => {
    if (!run) return;
    v.set(0);
    const c = animate(v, to, { duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.3 });
    return () => c.stop();
  }, [run, to, v]);
  return <motion.span>{text}</motion.span>;
}

export function SplitDemo({ pct, payoutMin, price }: { pct: number; payoutMin: number; price: number }) {
  const [ref, n] = useSequence(1, 120);
  const rows = [
    { label: `Đơn ${ORDER}, học viên trả đủ ${formatVnd(price)}`, ...splitOf(price, pct) },
    { label: `Một đơn khác, dùng mã giảm còn ${formatVnd(couponPrice(price))}`, ...splitOf(couponPrice(price), pct) },
  ];
  const balance = rows.reduce((s, r) => s + r.you, 0);
  return (
    <div ref={ref}>
      <Panel title="Kỳ chi trả tháng 11/2026" note="Ví dụ · tỷ lệ theo cài đặt hiện hành của nền tảng">
        <div className="mt-4 grid gap-5">
          {rows.map((r, i) => (
            <div key={r.label}>
              <p className="mb-2 text-sm text-muted-foreground">{r.label}</p>
              <div
                className={cn('flex h-11 overflow-hidden rounded-lg text-xs font-semibold transition-[clip-path] duration-700 sm:text-sm', EASE)}
                style={{ clipPath: n > 0 ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)', transitionDelay: `${i * 150}ms` }}
              >
                <span className="flex min-w-0 items-center bg-primary px-2 text-primary-foreground sm:px-3" style={{ width: `${pct}%` }}>
                  <span className="truncate">Bạn · {formatVnd(r.you)}</span>
                </span>
                <span className="flex min-w-0 flex-1 items-center bg-secondary px-2 text-secondary-foreground sm:px-3">
                  <span className="truncate">{formatVnd(r.platform)}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
        {/* Cuống chi trả: đường đứt có hai khấc ở mép panel, khấc cùng màu nền section */}
        <div className="relative -mx-5 mt-6 border-t-2 border-dashed px-5 pt-5 sm:-mx-6 sm:px-6">
          <span aria-hidden className="absolute top-0 left-0 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border bg-background" />
          <span aria-hidden className="absolute top-0 right-0 size-5 translate-x-1/2 -translate-y-1/2 rounded-full border bg-background" />
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Chốt kỳ</dt>
              <dd className="font-mono font-semibold">00:00 · 01/12/2026</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Chuyển tới</dt>
              <dd className="font-semibold">
                Vietcombank <span className="font-mono">••••4821</span>
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-muted-foreground">Số dư kỳ này</dt>
              <dd className="text-2xl font-extrabold tabular-nums">
                <CountUp to={balance} run={n > 0} />
              </dd>
            </div>
            <div className="col-span-2 text-xs text-muted-foreground">
              {balance >= payoutMin ? 'Đủ ngưỡng: chuyển khoản sau khi chốt kỳ.' : `Dưới ${formatVnd(payoutMin)}: cộng dồn sang kỳ sau.`}
            </div>
          </dl>
        </div>
      </Panel>
    </div>
  );
}
