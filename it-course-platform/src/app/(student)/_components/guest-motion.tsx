'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CircleCheck, LoaderCircle } from 'lucide-react';
import { MotionConfig, motion, type Variants } from 'motion/react';
import { cn } from '@/lib/utils';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = [0.16, 1, 0.3, 1] as const;

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

// Chỉ ẩn khối nằm dưới màn hình lúc mount, để JS chậm hay hỏng thì trang vẫn đủ nội dung.
function useArrive<T extends Element>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState<'shown' | 'hidden'>('shown');
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || el.getBoundingClientRect().top < window.innerHeight) return;
    setState('hidden');
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setState('shown');
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, state] as const;
}

const FOCUS_SHOWN = 'focus-within:opacity-100! focus-within:transform-none!';

export function Reveal({ children, delay = 0, y = 24, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  const [ref, state] = useArrive<HTMLDivElement>();
  return (
    <motion.div
      ref={ref}
      className={cn(FOCUS_SHOWN, className)}
      initial={false}
      animate={state}
      variants={{
        hidden: { opacity: 0, y, transition: { duration: 0 } },
        shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE, delay } },
      }}
    >
      {children}
    </motion.div>
  );
}

const listV: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.09 } } };
const itemV: Variants = {
  hidden: { opacity: 0, y: 20, transition: { duration: 0 } },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

export function RevealList({ children, ordered = false, className }: { children: ReactNode; ordered?: boolean; className?: string }) {
  const [ref, state] = useArrive<HTMLOListElement & HTMLUListElement>();
  const List = ordered ? motion.ol : motion.ul;
  return (
    <List ref={ref} className={className} variants={listV} initial={false} animate={state}>
      {children}
    </List>
  );
}

export function RevealItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.li className={cn(FOCUS_SHOWN, className)} variants={itemV}>
      {children}
    </motion.li>
  );
}

// Mặc định là trạng thái cuối; chỉ đặt về đầu khi khối sắp vào màn hình.
function useStaged(onArm: () => void, onRun: () => () => void) {
  const ref = useRef<HTMLLIElement & HTMLDivElement>(null);
  const cb = useRef({ onArm, onRun });
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    let stop = () => {};
    const arm = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        arm.disconnect();
        cb.current.onArm();
      },
      { rootMargin: '0px 0px 300px 0px' },
    );
    const run = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        run.disconnect();
        stop = cb.current.onRun();
      },
      { threshold: 0.6 },
    );
    arm.observe(el);
    run.observe(el);
    return () => {
      arm.disconnect();
      run.disconnect();
      stop();
    };
  }, []);
  return ref;
}

export function HeroCodeLesson({ title }: { title: string }) {
  const [done, setDone] = useState(true);
  const ref = useStaged(
    () => setDone(false),
    () => {
      const t = window.setTimeout(() => setDone(true), 900);
      return () => window.clearTimeout(t);
    },
  );
  return (
    <li ref={ref} className="flex items-center gap-3 rounded-lg px-3 py-2">
      {done ? (
        <CircleCheck className="size-4 shrink-0 text-success" aria-label="Đã đạt" />
      ) : (
        <LoaderCircle className="size-4 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none" aria-label="Đang chấm" />
      )}
      <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{title}</span>
      <span
        className={cn(
          'flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold transition-colors duration-300',
          done ? 'bg-success-soft text-success' : 'bg-secondary text-muted-foreground',
        )}
      >
        {done ? (
          <>
            Accepted · <span className="font-mono">8/8 test</span>
          </>
        ) : (
          'Đang chấm…'
        )}
      </span>
    </li>
  );
}

const TESTS = [3, 2, 4, 3, 5, 9, 6, 10]; // ms
const TOTAL_MS = TESTS.reduce((a, b) => a + b, 0);

export function VerdictDemo() {
  const [passed, setPassed] = useState(TESTS.length);
  const ref = useStaged(
    () => setPassed(0),
    () => {
      let n = 0;
      const timer = window.setInterval(() => {
        n += 1;
        setPassed(n);
        if (n >= TESTS.length) window.clearInterval(timer);
      }, 260);
      return () => window.clearInterval(timer);
    },
  );

  const done = passed >= TESTS.length;
  return (
    <div ref={ref} className="overflow-hidden rounded-xl border border-ink-border bg-ink text-ink-foreground shadow-lg">
      <div className="flex items-center justify-between border-b border-ink-border px-4 py-2.5 text-xs text-ink-muted">
        <span className="font-mono">softmax.py</span>
        <span>Python 3</span>
      </div>
      <pre className="overflow-x-auto px-4 py-3 font-mono text-[13px] leading-6">
        <code>
          <span className="text-ink-keyword">def</span> <span className="text-ink-title">softmax</span>(xs):{'\n'}
          {'    '}m = <span className="text-ink-builtin">max</span>(xs){'\n'}
          {'    '}e = [exp(x - m) <span className="text-ink-keyword">for</span> x <span className="text-ink-keyword">in</span> xs]{'\n'}
          {'    '}<span className="text-ink-keyword">return</span> [v / <span className="text-ink-builtin">sum</span>(e) <span className="text-ink-keyword">for</span> v <span className="text-ink-keyword">in</span> e]
        </code>
      </pre>
      <ol className="grid grid-cols-4 gap-1.5 border-t border-ink-border px-4 py-3" aria-label="Kết quả từng test">
        {TESTS.map((ms, i) => {
          const ok = i < passed;
          return (
            <li
              key={i}
              className={cn(
                'flex items-center gap-1 rounded-md px-2 py-1 font-mono text-[11px] transition-colors duration-300',
                ok ? 'bg-ink-success/15 text-ink-success' : 'bg-ink-hover text-ink-muted',
              )}
            >
              {ok ? <CircleCheck className="size-3" aria-hidden /> : <LoaderCircle className="size-3 animate-spin motion-reduce:animate-none" aria-hidden />}
              <span className="sr-only">{ok ? 'Đạt' : 'Đang chấm'}</span>
              {i + 1}
              {ok && <span className="ml-auto opacity-70">{ms}ms</span>}
            </li>
          );
        })}
      </ol>
      <p className="flex items-center gap-2 border-t border-ink-border px-4 py-3 text-sm font-semibold">
        {done ? (
          <>
            <CircleCheck className="size-4 text-ink-success" aria-hidden />
            <span className="text-ink-success">Accepted</span>
            <span className="font-mono font-normal text-ink-muted">· {TESTS.length}/{TESTS.length} test · {TOTAL_MS} ms</span>
          </>
        ) : (
          <>
            <LoaderCircle className="size-4 animate-spin text-ink-muted motion-reduce:animate-none" aria-hidden />
            <span className="text-ink-muted">Đang chấm…</span>
            <span className="font-mono font-normal text-ink-muted">{passed}/{TESTS.length} test</span>
          </>
        )}
      </p>
    </div>
  );
}
