'use client';

import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';
import { TeachCta } from './teach-cta';
import { useSequence } from './teach-motion';

const ActionLumi = dynamic(() => import('./teach-lumi').then((m) => m.ActionLumi), { ssr: false });

// Sọc thanh đập và sọc thân bảng nghiêng ngược nhau, xoay quanh mép tiếp giáp để khi đóng ghép thành hình chữ V.
const Stripes = ({ className, stick }: { className?: string; stick?: boolean }) => (
  <span aria-hidden className={cn('flex overflow-hidden bg-ink', className)}>
    {Array.from({ length: 30 }, (_, i) => (
      <span
        key={i}
        className={cn(
          '-mx-1 h-full w-10 shrink-0',
          stick ? 'origin-bottom -skew-x-[28deg]' : 'origin-top skew-x-[28deg]',
          i % 2 ? 'bg-ink' : 'bg-ink-foreground',
        )}
      />
    ))}
  </span>
);

export function TeachClose({ today }: { today: string }) {
  const [ref, n, armed] = useSequence(1, 150);
  const closed = n > 0;
  const fields = [
    ['Khoá', 'Của bạn'],
    ['Chương', '1'],
    ['Bài', '1.1'],
    ['Ngày', today],
  ];
  return (
    <section aria-labelledby="teach-close" className="bg-background pt-6 pb-20 lg:pb-28">
      <div ref={ref} className="mx-auto grid max-w-5xl items-end gap-4 px-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-0">
        <div className="min-w-0">
          <div
            className={cn(
              'relative z-10 h-10 origin-[1.25rem_100%] transition-[rotate] sm:h-12',
              closed ? 'duration-200 ease-in' : 'duration-0',
              armed && !closed && '-rotate-[10deg]',
            )}
          >
            <Stripes stick className="h-full rounded-t-xl ring-1 ring-ink-border" />
            <span aria-hidden className="absolute bottom-1 left-3 size-3 rounded-full bg-ink-muted ring-2 ring-ink" />
          </div>
          <div className={cn('rounded-b-2xl bg-ink text-ink-foreground shadow-xl', closed && armed && 'animate-slate-hit motion-reduce:animate-none')}>
            <Stripes className="h-6 border-t-2 border-ink sm:h-7" />
            <div className="px-6 pt-7 pb-8 sm:px-10 sm:pt-9 sm:pb-10">
              <h2 id="teach-close" className="max-w-xl text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">
                Cảnh quay đầu tiên của khoá học bắt đầu từ đây.
              </h2>
              <dl className="mt-7 grid grid-cols-2 border-y border-ink-border sm:grid-cols-4">
                {fields.map(([k, v], i) => (
                  <div
                    key={k}
                    className={cn(
                      'border-ink-border py-3',
                      i % 2 ? 'border-l px-4' : 'pr-4',
                      i > 1 && 'border-t sm:border-t-0',
                      i === 2 && 'sm:border-l sm:pl-4',
                    )}
                  >
                    <dt className="text-xs text-ink-muted">{k}</dt>
                    <dd className={cn('mt-0.5 text-lg font-semibold', i > 0 && 'font-mono')}>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8">
                <TeachCta onDark />
              </div>
            </div>
          </div>
        </div>
        <div className="mx-auto -mt-8 aspect-[380/300] w-72 lg:mt-0 lg:-ml-10 lg:w-[22rem]">
          <ActionLumi phase={!armed ? 'final' : closed ? 'go' : 'ready'} className="size-full" />
        </div>
      </div>
    </section>
  );
}
