'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { Megaphone } from './megaphone-scene';

export function MegaphoneLumi() {
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<Megaphone | null>(null);
  const [ready, setReady] = useState(false);

  // Ảnh tĩnh là khung đầu của cảnh 3D: giữ nguyên khi máy giảm chuyển động hoặc không có WebGL.
  useEffect(() => {
    const host = stage.current!;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let gone = false;
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        try {
          const { createMegaphone } = await import('./megaphone-scene');
          if (gone) return;
          scene.current = createMegaphone(host);
          await scene.current.ready;
          if (!gone) setReady(true);
        } catch {}
      },
      { rootMargin: '500px 0px' },
    );
    io.observe(host);
    return () => {
      gone = true;
      io.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return (
    <div className="relative aspect-[1476/825] w-full">
      <Image
        src="/images/guest-megaphone.webp"
        alt="Lumi cầm loa"
        width={1240}
        height={765}
        sizes="(min-width: 1000px) 460px, 84vw"
        className={cn('absolute right-0 bottom-0 h-auto w-[84.01%] transition-opacity duration-300', ready && 'opacity-0')}
      />
      <div ref={stage} aria-hidden className={cn('absolute inset-x-0 -top-[12.12%] bottom-0 cursor-pointer transition-opacity duration-300', !ready && 'pointer-events-none opacity-0')} />
    </div>
  );
}
