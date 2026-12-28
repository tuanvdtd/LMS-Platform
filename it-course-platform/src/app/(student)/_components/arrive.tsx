'use client';

import { useEffect, useRef, type ComponentProps, type ElementType } from 'react';

type ArriveProps = ComponentProps<'div'> & { as?: ElementType; onArrive?: () => void };

// Các phần tử con mang class arrive-* chờ tới khi khối này cuộn vào màn hình rồi mới chạy (globals.css).
// Chỉ khối còn nằm dưới màn hình lúc mount mới chờ, để JS chậm hay hỏng thì trang vẫn đủ nội dung.
export function Arrive({ as: Tag = 'div', onArrive, ...props }: ArriveProps) {
  const ref = useRef<HTMLElement>(null);
  const callback = useRef(onArrive);

  useEffect(() => {
    const el = ref.current!;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.arrive = 'wait';
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        el.dataset.arrive = 'in';
        callback.current?.();
      },
      { rootMargin: '0px 0px -18% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <Tag ref={ref} {...props} />;
}
