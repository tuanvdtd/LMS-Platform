'use client';

import { useState, type CSSProperties } from 'react';
import dynamic from 'next/dynamic';
import { Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TeachCta } from './teach-cta';
import { STATIONS } from './teach-data';

const StudioLumi = dynamic(() => import('./teach-lumi').then((m) => m.StudioLumi), { ssr: false });

const TITLE = 'Chia sẻ kiến thức IT của bạn, Aolumi lo phần còn lại.';
const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });
const RISE = 'animate-rise-in motion-reduce:animate-none';

export function TeachHero({ courseTitle }: { courseTitle: string }) {
  const [cta, setCta] = useState(false);
  const [paused, setPaused] = useState(false);
  const words = TITLE.split(' ');
  return (
    <section aria-labelledby="teach-title" className="bg-ink text-ink-foreground">
      <div className="mx-auto max-w-screen-xl px-4 pt-10 pb-12 lg:pt-12 lg:pb-10">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,33.75rem)_minmax(0,1fr)] lg:gap-16">
          <div className="min-w-0">
            <h1 id="teach-title" className="text-4xl leading-[1.1] font-extrabold tracking-tight text-balance md:text-5xl xl:text-[3.5rem]">
              {words.map((w, i) => (
                <span key={i}>
                  <span className={cn('inline-block', RISE, w === 'Aolumi' && 'text-ink-builtin')} style={delay(80 + i * 55)}>
                    {w}
                  </span>
                  {i < words.length - 1 && ' '}
                </span>
              ))}
            </h1>
            <p className={cn('mt-6 max-w-xl text-lg/relaxed text-pretty text-ink-foreground/80', RISE)} style={delay(520)}>
              Bạn mang kiến thức, Aolumi lo môi trường để dạy: xử lý video bài giảng, chấm quiz và bài code tự động, kiểm duyệt khoá,
              thanh toán và chi trả doanh thu. Bắt đầu miễn phí, chỉ cần xác minh khi muốn bán khoá.
            </p>
            <div className={cn('mt-8', RISE)} style={delay(640)}>
              <TeachCta onDark onIntent={setCta} />
            </div>
          </div>
          <div
            className={cn(
              'relative aspect-[600/460] w-full overflow-hidden rounded-[28px] bg-illus-stage lg:max-w-[33.75rem] lg:justify-self-end',
              RISE,
            )}
            style={delay(260)}
          >
            <div role="img" aria-label="Minh hoạ: Lumi ngồi sau bàn quay bài giảng, nói vào micro và giảng về phía màn hình code" className="absolute inset-0">
              <StudioLumi cta={cta} paused={paused} className="absolute inset-0" />
            </div>
            <button
              type="button"
              onClick={() => setPaused((v) => !v)}
              aria-label={paused ? 'Chạy hoạt ảnh' : 'Tạm dừng hoạt ảnh'}
              aria-pressed={paused}
              className="absolute right-3 bottom-3 grid size-9 place-items-center rounded-full bg-ink/60 text-ink-foreground outline-none hover:bg-ink focus-visible:ring-3 focus-visible:ring-ring/60 motion-reduce:hidden"
            >
              {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
            </button>
          </div>
        </div>
        <StationTrack courseTitle={courseTitle} />
      </div>
    </section>
  );
}

function StationTrack({ courseTitle }: { courseTitle: string }) {
  return (
    <div className="mt-10 border-t border-ink-border pt-6">
      <p className={cn('text-sm text-ink-muted', RISE)} style={delay(760)}>
        Ví dụ · Một đơn hàng của khoá <span className="font-semibold text-ink-foreground">{courseTitle}</span>, đi từ chương đầu
        tiên tới khoản chi trả
      </p>
      <ol className="relative mt-6 grid gap-4 sm:grid-cols-5 sm:gap-6">
        <span
          aria-hidden
          className="absolute top-4 bottom-4 left-[15px] w-0.5 origin-top bg-ink-border sm:inset-x-4 sm:top-[15px] sm:bottom-auto sm:h-0.5 sm:w-auto sm:origin-left sm:animate-draw-x motion-reduce:animate-none"
          style={delay(820)}
        />
        {STATIONS.map((s, i) => (
          <li key={s.id} className="relative min-w-0">
            <a
              href={`#tram-${s.id}`}
              className="group flex items-start gap-3 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/60 sm:flex-col"
            >
              <span
                className={cn(
                  'relative grid size-8 shrink-0 animate-pop-in place-items-center rounded-full border-2 text-sm font-bold transition-colors motion-reduce:animate-none',
                  i === 0
                    ? 'border-primary bg-primary text-primary-foreground ring-4 ring-primary/30'
                    : 'border-ink-border bg-ink text-ink-muted group-hover:border-ink-muted group-hover:text-ink-foreground',
                )}
                style={delay(900 + i * 140)}
              >
                {i + 1}
              </span>
              <span className={cn('min-w-0', RISE)} style={delay(960 + i * 140)}>
                <span className="block font-semibold group-hover:underline group-hover:underline-offset-4">{s.title}</span>
                <span className="block text-sm text-ink-muted">{s.note}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
