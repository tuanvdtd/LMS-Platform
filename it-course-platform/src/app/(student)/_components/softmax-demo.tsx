'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Arrive } from './arrive';
import { order } from './arrive-words';

const TESTS = 8;
const FIXES = [
  { code: 'e = [exp(x) for x in xs]', passed: 6, verdict: 'Runtime Error', why: 'Test 7 và 8 có số rất lớn, exp(x) bị tràn số.' },
  { code: 'e = [x - m for x in xs]', passed: 0, verdict: 'Wrong Answer', why: 'Thiếu hàm mũ nên các xác suất đều sai.' },
  { code: 'e = [exp(x - m) for x in xs]', passed: 8, verdict: 'Accepted', why: 'Trừ đi số lớn nhất trước khi lấy mũ nên không còn tràn số.' },
];

const AUTO_SUBMIT_AFTER = 2400; // ms: sau khi 4 dòng code và 8 ô test đã hiện hết

function Line({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <span className="block">
      <span className="text-ink-muted select-none">{n}  </span>
      <span className="arrive-type inline-block" style={order(n - 1, 200)}>{children}</span>
    </span>
  );
}

export function SoftmaxDemo({ children }: { children: React.ReactNode }) {
  const [chosen, setChosen] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const auto = useRef(0);
  const fix = FIXES[chosen];

  useEffect(() => () => window.clearTimeout(auto.current), []);

  // Tự nộp bài đầu tiên để người xem thấy test sáng lên; đã bấm gì thì thôi.
  function autoSubmit() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    auto.current = window.setTimeout(() => setSubmitted(true), AUTO_SUBMIT_AFTER);
  }
  function act(next: { chosen?: number; submitted: boolean }) {
    window.clearTimeout(auto.current);
    if (next.chosen !== undefined) setChosen(next.chosen);
    setSubmitted(next.submitted);
  }

  return (
    <div className="guest-gutter flex flex-wrap gap-x-18 gap-y-10 py-[clamp(3rem,6vw,5.5rem)]">
      <Arrive className="min-w-0 flex-[1_1_22.5rem]">
        {children}
        <div role="group" aria-label="Chọn cách viết dòng 3" className="mt-6.5 grid gap-2">
          {FIXES.map((f, i) => (
            <button
              key={f.code}
              type="button"
              aria-pressed={i === chosen}
              onClick={() => act({ chosen: i, submitted: false })}
              style={order(i, 500)}
              className="arrive-side min-h-12 cursor-pointer rounded-md border-2 border-ink-border px-4 py-2 text-left font-mono text-[0.9375rem]/normal font-medium outline-none transition-colors hover:bg-ink-hover focus-visible:ring-3 focus-visible:ring-ink-foreground/60 aria-pressed:border-poster-orange aria-pressed:bg-ink-hover"
            >
              {f.code}
            </button>
          ))}
        </div>
      </Arrive>

      <Arrive onArrive={autoSubmit} className="min-w-0 flex-[1.25_1_26.25rem] max-sm:basis-full">
        <pre className="overflow-x-auto font-mono text-[clamp(0.9375rem,1.5vw,1.3125rem)] leading-[1.75] font-medium text-ink-foreground/90">
          <Line n={1}>def softmax(xs):</Line>
          <Line n={2}>{'    m = max(xs)'}</Line>
          <Line n={3}><span className="bg-poster-orange text-poster-ink">{`    ${fix.code}`}</span></Line>
          <Line n={4}>{'    return [v / sum(e) for v in e]'}</Line>
        </pre>
        <div aria-hidden className="mt-7 grid grid-cols-8 gap-1">
          {Array.from({ length: TESTS }, (_, i) => (
            <div
              key={i}
              style={{ ...order(i, 1300), transitionDelay: submitted ? `${i * 110}ms` : '0ms' }}
              className={cn(
                'arrive-pop grid h-18 place-items-center text-xl font-extrabold text-poster-ink transition-colors duration-250 motion-reduce:transition-none',
                !submitted ? 'bg-ink-muted' : i < fix.passed ? 'bg-ink-success' : 'bg-poster-orange',
              )}
            >
              {i + 1}
            </div>
          ))}
        </div>
        <div className="mt-4.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5">
          <p role="status" className="flex-[1_1_16.25rem] text-[1.0625rem]/normal">
            <strong className="block text-[1.375rem]">{submitted ? `${fix.verdict}, ${fix.passed} trên ${TESTS} test` : 'Chưa nộp'}</strong>
            <span className="text-ink-foreground/80">{submitted ? fix.why : `${TESTS} test đang chờ bài của bạn.`}</span>
          </p>
          <Button
            size="lg"
            onClick={() => act({ submitted: true })}
            className="h-12 bg-ink-foreground px-6.5 text-base font-bold text-ink shadow-none hover:bg-ink-foreground/85 hover:shadow-none focus-visible:ring-ink-foreground/60"
          >
            Nộp bài
          </Button>
        </div>
      </Arrive>
    </div>
  );
}
