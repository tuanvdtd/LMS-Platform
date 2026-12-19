'use client';

import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

// Bề rộng mỗi mục: dưới sm luôn hở một phần mục kế tiếp để thấy là trượt được.
export const ROW_COURSE = 'w-[86%] sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)]';
export const ROW_LESSON = 'w-[86%] sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]';

// Hàng trượt ngang. Cảm ứng thì vuốt; chuột thì bấm mũi tên, mũi tên chỉ hiện khi còn nội dung về phía đó.
// `startAt`: mục cần nằm trong tầm nhìn lúc mở.
export function ScrollRow({ label, item = ROW_COURSE, className, ordered, startAt = 0, children }: {
  label: string;
  item?: string;
  className?: string;
  ordered?: boolean;
  startAt?: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [more, setMore] = useState({ left: false, right: false });
  const count = Children.count(children);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const left = el.scrollLeft > 8;
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 8;
      setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
    };
    const ro = new ResizeObserver(update);
    ro.observe(el);
    el.addEventListener('scroll', update, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [count]);

  useEffect(() => {
    const el = ref.current;
    const target = el?.children[startAt] as HTMLElement | undefined;
    if (el && target && startAt > 0) el.scrollLeft = target.offsetLeft - (el.clientWidth - target.offsetWidth) / 2;
  }, [startAt]);

  const go = (dir: 1 | -1) =>
    ref.current?.scrollBy({
      left: dir * ref.current.clientWidth,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  // Thẻ khoá dọc: mũi tên nằm ngang tầm ảnh bìa để không đè lên tên khoá.
  const arrow = cn(
    item === ROW_COURSE ? 'top-1/3' : 'top-1/2',
    'absolute z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full border bg-card text-foreground shadow-lg outline-none transition-colors hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 md:grid',
  );
  const List = ordered ? 'ol' : 'ul';

  return (
    <div className="relative">
      <List
        ref={(el: HTMLElement | null) => { ref.current = el; }}
        aria-label={label}
        // overflow-x cắt luôn chiều dọc: chừa đệm để thẻ nhấc lên và bóng lúc hover không bị che, margin âm bù lại bố cục
        className={cn(
          'relative -mx-4 -mt-3 -mb-5 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pt-3 pb-5 [scrollbar-width:none] md:-mx-2 md:scroll-px-2 md:px-2',
          className,
        )}
      >
        {Children.map(children, (c) => <li className={cn('shrink-0 snap-start', item)}>{c}</li>)}
      </List>
      {more.left && (
        <button type="button" aria-label={`${label}: lùi lại`} onClick={() => go(-1)} className={cn(arrow, '-left-4')}>
          <ChevronLeft className="size-5" aria-hidden />
        </button>
      )}
      {more.right && (
        <button type="button" aria-label={`${label}: xem tiếp`} onClick={() => go(1)} className={cn(arrow, '-right-4')}>
          <ChevronRight className="size-5" aria-hidden />
        </button>
      )}
    </div>
  );
}
