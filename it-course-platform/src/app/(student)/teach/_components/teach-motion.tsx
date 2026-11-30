'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Chỉ diễn với khối đang nằm dưới màn hình lúc tải: khối đã trong / trên màn hình (vào thẳng bằng #neo, tải lại giữa trang,
// cuộn ngược) giữ nguyên trạng thái cuối. Diễn khi mép trên khối vượt qua 80% chiều cao màn hình, nên khối cao hơn màn hình
// vẫn chạy được. Mặc định (chưa có JS, giảm chuyển động) là trạng thái cuối.
function useArrival(onArrive: () => void, onArm: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const cb = useRef({ onArrive, onArm });
  useLayoutEffect(() => {
    cb.current = { onArrive, onArm };
  });
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced() || el.getBoundingClientRect().top < window.innerHeight) return;
    cb.current.onArm();
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        cb.current.onArrive();
      },
      { rootMargin: '0px 0px -20% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

// Đếm 0 → total theo nhịp stepMs khi khối tới. armed = khối đã được đặt về đầu để diễn (false: đứng sẵn trạng thái cuối).
export function useSequence(total: number, stepMs: number) {
  const [n, setN] = useState(total);
  const [armed, setArmed] = useState(false);
  const timer = useRef(0);
  const ref = useArrival(
    () => {
      let i = 0;
      timer.current = window.setInterval(() => {
        i += 1;
        setN(i);
        if (i >= total) window.clearInterval(timer.current);
      }, stepMs);
    },
    () => {
      setN(0);
      setArmed(true);
    },
  );
  useEffect(() => () => window.clearInterval(timer.current), []);
  return [ref, n, armed] as const;
}

export function Arrive({ children, delay = 0, from = 'up', className }: { children: ReactNode; delay?: number; from?: 'up' | 'right'; className?: string }) {
  const [state, setState] = useState<'shown' | 'armed' | 'in'>('shown');
  const ref = useArrival(
    () => setState('in'),
    () => setState('armed'),
  );
  const style: CSSProperties = state === 'in' ? { transitionDelay: `${delay}ms` } : {};
  return (
    <div
      ref={ref}
      style={style}
      className={cn(
        'transition-[opacity,translate,scale] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]',
        state === 'armed' && (from === 'up' ? 'translate-y-6 opacity-0' : 'translate-x-10 scale-[0.98] opacity-0'),
        className,
      )}
    >
      {children}
    </div>
  );
}
