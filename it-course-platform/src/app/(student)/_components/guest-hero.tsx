'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Classroom } from './classroom-scene';

const FIELDS = ['Web', 'Dữ liệu', 'AI', 'Di động', 'Game', 'Thiết kế'];

export function GuestHero() {
  const hero = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const classroom = useRef<Classroom | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [teaching, setTeaching] = useState(0);

  // Header mang màu của màn đầu cho tới khi màn đầu cuộn hết lên trên (xem [data-hero] ở globals.css).
  useEffect(() => {
    const el = hero.current!;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute('data-past', !e.isIntersecting), { rootMargin: '-65px 0px 0px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const host = stage.current!;
    let gone = false;
    (async () => {
      try {
        const [{ createClassroom }] = await Promise.all([
          import('./classroom-scene'),
          document.fonts.load(`800 40px ${getComputedStyle(host).fontFamily}`, 'Dữ liệu'),
        ]);
        if (gone) return;
        classroom.current = createClassroom(host, FIELDS, setTeaching);
        await classroom.current.ready;
        if (!gone) setState('ready');
      } catch {
        if (!gone) setState('failed');
      }
    })();
    return () => {
      gone = true;
      classroom.current?.dispose();
      classroom.current = null;
    };
  }, []);

  return (
    <section
      ref={hero}
      data-hero
      aria-labelledby="guest-hero"
      className="on-blue relative -mt-(--header-h) flex min-h-[max(48.75rem,100svh)] flex-col overflow-hidden bg-background pt-(--header-h) text-foreground min-[1000px]:min-h-[max(37.5rem,100svh)]"
    >
      {state === 'failed' && (
        <Image
          src="/images/guest-classroom.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[96%_50%] max-[999px]:top-auto! max-[999px]:h-[42%]!"
        />
      )}
      <div
        ref={stage}
        role="img"
        aria-label="Lớp học trên laptop: một Lumi đứng dạy trước màn hình, các Lumi khác ngồi học trên bàn phím"
        className={cn('absolute inset-0 transition-opacity duration-500', state !== 'ready' && 'opacity-0')}
      />

      <div className="guest-gutter pointer-events-none relative">
        <div className="pointer-events-auto pt-1 min-[1000px]:max-w-[min(42vw,43.75rem)] min-[1000px]:pt-[clamp(0.625rem,3.4vw,4.75rem)]">
          <h1
            id="guest-hero"
            className="guest-display text-[clamp(2.5rem,11.6vw,5.25rem)] leading-[1.12] tracking-[-0.04em] min-[1000px]:text-[clamp(2.375rem,5.3vw,6rem)]"
          >
            <span className="block whitespace-nowrap">Chia sẻ</span> <span className="block whitespace-nowrap">và học tập</span>{' '}
            <span className="block whitespace-nowrap">khoá học IT</span>
          </h1>
          <p className="mt-[clamp(0.75rem,1.2vw,1.375rem)] max-w-[27.5rem] text-lg/[1.55] font-medium text-pretty">
            Học từ khoá học của người đi trước, rồi mở khoá học của chính bạn. Một tài khoản dùng được cho cả học và dạy.
          </p>
          <div className="mt-[clamp(0.875rem,1.3vw,1.5rem)] flex w-fit items-center gap-2.5 sm:gap-3">
            <Link href="/register" className={cn(buttonVariants({ size: 'lg' }), 'h-14 px-3 text-[0.9375rem] font-bold shadow-none hover:shadow-none min-[390px]:px-4 min-[390px]:text-base sm:px-6.5 sm:text-lg')}>
              Đăng ký miễn phí
            </Link>
            <Link href="/teach" className={cn(buttonVariants({ variant: 'ghost', size: 'lg' }), 'h-14 border-2 border-current px-3 text-[0.9375rem] font-bold min-[390px]:px-4 min-[390px]:text-base sm:px-5.5 sm:text-lg')}>
              Dạy trên Aolumi
            </Link>
          </div>
          {state === 'ready' && (
            <div
              role="group"
              aria-label="Mời một Lumi lên dạy"
              className="sr-only mt-4 flex-wrap gap-2 focus-within:not-sr-only focus-within:mt-4 focus-within:flex"
            >
              {FIELDS.map((field, i) => (
                <Button
                  key={field}
                  variant="ghost"
                  aria-pressed={i === teaching}
                  onClick={() => classroom.current?.teach(i)}
                  className="border-2 border-current aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                >
                  {field}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
