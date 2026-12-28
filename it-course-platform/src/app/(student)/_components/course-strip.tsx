'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, RotateCw, WifiOff } from 'lucide-react';
import { CourseThumb } from '@/components/shared/course-thumb';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { listPopularCourses } from '@/lib/api/catalog-client';
import { formatHoursMinutes, type CourseCard, type CourseList } from '@/types/catalog';
import { formatPrice } from '@/types/instructor-course';
import { Arrive } from './arrive';
import { Words, order } from './arrive-words';

type Filter = { key: string; label: string; params: { category?: string; price?: 'free' } };
type StripState = CourseCard[] | 'loading' | 'error';

const POPULAR: Filter = { key: 'popular', label: 'Nhiều người học', params: {} };
const FREE: Filter = { key: 'free', label: 'Miễn phí', params: { price: 'free' } };

// Đệm 4px bù bằng lề âm để viền focus không bị khung cuộn cắt.
const track = 'mx-[calc(var(--guest-gutter)-0.25rem)] flex snap-x snap-mandatory scroll-px-1 gap-6 overflow-x-auto p-1 [scrollbar-width:none]';
// Số bìa trọn trong khung: 1, 2, 3, 4 rồi 5 theo bề rộng.
const item =
  'w-full min-w-0 shrink-0 snap-start min-[640px]:w-[calc((100%-1.5rem)/2)] min-[1000px]:w-[calc((100%-3rem)/3)] min-[1200px]:w-[calc((100%-4.5rem)/4)] min-[1800px]:w-[calc((100%-6rem)/5)]';
const sizes = '(min-width: 1800px) 20vw, (min-width: 1200px) 25vw, (min-width: 1000px) 33vw, (min-width: 640px) 50vw, 100vw';

export function StripSkeleton() {
  return (
    <div className={track} role="status" aria-busy="true" aria-label="Đang tải">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className={item}>
          <Skeleton className="aspect-video w-full rounded-md" />
          <Skeleton className="mt-4 h-4.5 w-4/5" />
          <Skeleton className="mt-3 h-4 w-3/5" />
        </div>
      ))}
    </div>
  );
}

export function CourseStrip({ initial, categories }: { initial: CourseList | null; categories: { slug: string; name: string }[] }) {
  const [filter, setFilter] = useState(POPULAR);
  const [byKey, setByKey] = useState<Record<string, StripState>>({ [POPULAR.key]: initial?.items ?? 'loading' });
  const [total, setTotal] = useState(initial?.total);
  const [edge, setEdge] = useState({ start: true, end: true });
  const strip = useRef<HTMLUListElement>(null);

  // initial = null khi trang tĩnh được dựng lúc BE tắt: gọi lại từ trình duyệt thay vì giữ lỗi tới lần revalidate
  useEffect(() => {
    if (initial) return;
    listPopularCourses().then(
      (d) => {
        setTotal(d.total);
        setByKey((m) => ({ ...m, [POPULAR.key]: d.items }));
      },
      () => setByKey((m) => ({ ...m, [POPULAR.key]: 'error' })),
    );
  }, [initial]);

  const state = byKey[filter.key] ?? 'loading';

  function measure() {
    const el = strip.current;
    if (el) setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }
  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [state]);

  function load(f: Filter) {
    setByKey((m) => ({ ...m, [f.key]: 'loading' }));
    listPopularCourses(f.params).then(
      (d) => setByKey((m) => ({ ...m, [f.key]: d.items })),
      () => setByKey((m) => ({ ...m, [f.key]: 'error' })),
    );
  }

  function select(f: Filter) {
    setFilter(f);
    if (!byKey[f.key]) load(f);
  }

  function slide(direction: -1 | 1) {
    const el = strip.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el?.scrollBy({ left: direction * el.clientWidth, behavior: reduced ? 'instant' : 'smooth' });
  }

  const still = typeof state === 'string' || state.length === 0;
  const filters = [POPULAR, FREE, ...categories.map((c): Filter => ({ key: `category:${c.slug}`, label: c.name, params: { category: c.slug } }))];

  return (
    <section aria-labelledby="guest-courses" className="pt-[clamp(3.5rem,6.4vw,6.25rem)]">
      <Arrive className="guest-gutter flex flex-wrap items-center justify-between gap-x-8 gap-y-3.5">
        <h2 id="guest-courses" className="guest-display text-[clamp(2rem,3vw,3.5rem)] leading-[1.1] tracking-[-0.035em]">
          <Words>{total ? `Chọn trong ${total} khoá` : 'Chọn khoá học của bạn'}</Words>
        </h2>
        <div
          role="group"
          aria-label="Lọc khoá học"
          className="flex gap-2 py-1 max-[999px]:-mx-(--guest-gutter) max-[999px]:w-screen max-[999px]:overflow-x-auto max-[999px]:px-(--guest-gutter) max-[999px]:[scrollbar-width:none] min-[1000px]:flex-wrap"
        >
          {filters.map((f, i) => (
            <Button
              key={f.key}
              variant={f.key === filter.key ? 'default' : 'ghost'}
              size="lg"
              aria-pressed={f.key === filter.key}
              onClick={() => select(f)}
              style={order(i, 200)}
              className={cn(
                'arrive-soft border-2 border-foreground px-3.5 text-[0.9375rem] font-bold',
                f.key === filter.key && 'bg-foreground text-background shadow-none hover:bg-foreground hover:shadow-none',
              )}
            >
              {f.label}
            </Button>
          ))}
        </div>
      </Arrive>

      <Arrive className="mt-[clamp(1.125rem,1.8vw,1.75rem)]">
        {state === 'loading' ? (
          <StripSkeleton />
        ) : state === 'error' ? (
          <div className="guest-gutter flex flex-col items-center gap-3 py-10 text-center">
            <WifiOff className="size-6 text-muted-foreground" aria-hidden />
            <p className="font-semibold">Không thể tải khoá học, vui lòng thử lại</p>
            <Button variant="outline" onClick={() => load(filter)}><RotateCw data-icon="inline-start" />Thử lại</Button>
          </div>
        ) : state.length === 0 ? (
          <div className="guest-gutter flex flex-col items-center gap-3 py-10 text-center">
            <BookOpen className="size-6 text-muted-foreground" aria-hidden />
            <p className="font-semibold">Chưa có khoá học nào ở mục này</p>
          </div>
        ) : (
          <ul key={filter.key} ref={strip} onScroll={measure} onAnimationEnd={measure} className={track}>
            {state.map((c, i) => (
              <li key={c.id} className={item}>
                {/* Dịch chuyển nằm ở link: dịch chính <li> thì khung cuộn sẽ bám theo điểm snap đang chạy. */}
                <Link href={`/course/${c.slug}`} style={order(i)} className="arrive-run group block rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                  <div className="relative overflow-hidden rounded-md">
                    <CourseThumb
                      src={c.thumbnailUrl}
                      sizes={sizes}
                      className="transition-transform duration-500 ease-out group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transform-none"
                    />
                    <span
                      aria-hidden
                      className="absolute right-3 bottom-3 grid size-11 translate-y-16 place-items-center rounded-full bg-poster-ink text-white transition-transform duration-300 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none"
                    >
                      <ArrowRight className="size-5" strokeWidth={2.6} />
                    </span>
                  </div>
                  <strong className="mt-3 block truncate text-lg/snug tracking-[-0.01em]" title={c.title}>
                    {c.title.split(': ')[0]}
                  </strong>
                  <span className="mt-0.5 flex justify-between gap-3">
                    <span className="truncate text-secondary-foreground">{c.instructor.name}, {formatHoursMinutes(c.totalDurationSec)}</span>
                    <strong className="shrink-0">{formatPrice(c.priceAmount)}</strong>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Arrive>

      <div className="guest-gutter flex min-h-11 items-center justify-between gap-4 pt-3.5">
        <Link href="/courses" className={buttonVariants({ variant: 'link', className: 'h-11 px-0 text-base font-bold text-foreground underline' })}>
          Xem tất cả khoá học
        </Link>
        <div className="flex gap-2">
          {([[-1, 'Xem các khoá trước', ChevronLeft, edge.start], [1, 'Xem các khoá tiếp theo', ChevronRight, edge.end]] as const).map(
            ([direction, label, Icon, atEdge]) => (
              <Button
                key={label}
                size="icon"
                aria-label={label}
                disabled={still || atEdge}
                onClick={() => slide(direction)}
                className="size-11 bg-foreground text-background shadow-none hover:bg-foreground/85 hover:shadow-none disabled:opacity-30"
              >
                <Icon className="size-5" strokeWidth={2.8} aria-hidden />
              </Button>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
