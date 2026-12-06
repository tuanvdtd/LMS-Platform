'use client';

import { useEffect, useState } from 'react';
import { Alignment, Fit, Layout, RuntimeLoader, useRive } from '@rive-app/react-canvas-lite';
import { Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils';

// Wasm tự host (postinstall copy vào public/rive), không gọi CDN.
RuntimeLoader.setWasmUrl('/rive/rive.wasm');

const LAYOUT = new Layout({ fit: Fit.Contain, alignment: Alignment.BottomCenter });
// Tâm mặt Lumi trên artboard 300×300 (lỗ chữ "a"), để tính hướng nhìn.
const FACE = { x: 142 / 300, y: 176 / 300 };

// Mascot Lumi (Rive, state machine "Lumi"): thở, chớp mắt, nhìn theo con trỏ (input lookX/lookY -1..1);
// rê chuột thì cười vẫy tay, bấm thì nhảy mừng (listener trong file .riv).
// celebrateAfter (ms): tự nhảy mừng sau khi Lumi vào màn hình, khớp lúc bài code trên thẻ hero ra Accepted.
// Giảm chuyển động: đứng yên, không theo chuột, không tự nhảy.
export function GuestLumi({ celebrateAfter, className }: { celebrateAfter?: number; className?: string }) {
  const [reduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [ready, setReady] = useState(false);
  const { rive, canvas, RiveComponent } = useRive({
    src: '/rive/guest-home.riv',
    artboard: 'Lumi',
    stateMachine: 'Lumi',
    autoplay: !reduced,
    layout: LAYOUT,
    onLoad: () => setReady(true),
  });

  useEffect(() => {
    if (!rive || !canvas || reduced) return;
    const inputs = rive.stateMachineInputs('Lumi') ?? [];
    const input = (name: string) => inputs.find((i) => i.name === name);
    const [lookX, lookY, celebrate] = [input('lookX'), input('lookY'), input('celebrate')];
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let raf = 0;
    // Lerp mỗi frame tới hướng con trỏ cho mắt "đuổi" mềm, dừng khi đã tới nơi.
    const step = () => {
      cur.x += (target.x - cur.x) * 0.14;
      cur.y += (target.y - cur.y) * 0.14;
      if (lookX) lookX.value = cur.x;
      if (lookY) lookY.value = cur.y;
      raf = Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) > 0.002 ? requestAnimationFrame(step) : 0;
    };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width * FACE.x);
      const dy = e.clientY - (r.top + r.height * FACE.y);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 360); // xa thì nhìn hết cỡ, gần thì nhìn nhẹ
      target.x = (dx / d) * k;
      target.y = (dy / d) * k;
      if (!raf) raf = requestAnimationFrame(step);
    };
    // Bấm vào Lumi thì nhảy mừng (bắn trigger từ JS cho chắc ăn trên mọi runtime)
    const onDown = () => celebrate?.fire();
    window.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerdown', onDown);
    // Trên mobile Lumi nằm dưới màn đầu: đếm giờ nhảy mừng từ lúc Lumi vào màn hình, không phải lúc tải.
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || celebrateAfter == null) return;
        io.disconnect();
        timer = window.setTimeout(() => celebrate?.fire(), celebrateAfter);
      },
      { threshold: 0.6 },
    );
    io.observe(canvas);
    return () => {
      window.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      cancelAnimationFrame(raf);
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [rive, canvas, reduced, celebrateAfter]);

  return (
    <div aria-hidden className={cn('transition-opacity duration-500', ready ? 'opacity-100' : 'opacity-0', className)}>
      <RiveComponent />
    </div>
  );
}

const SCENE_LAYOUT = new Layout({ fit: Fit.Contain, alignment: Alignment.Center });

// Cảnh minh hoạ (artboard trùng tên state machine) tự lặp; giữ sẵn khung 4:3 nên không xô layout.
// Khung đầu của mỗi vòng lặp là trạng thái đầy đủ, nên khi giảm chuyển động (không autoplay) vẫn là một hình có nghĩa.
// Cảnh lặp không tự dừng nên có nút tạm dừng (WCAG 2.2.2); máy có chuột chỉ hiện nút khi rê vào cảnh, màn cảm ứng luôn hiện.
export function GuestScene({ artboard, label, className }: { artboard: 'Study' | 'Teach' | 'Ask' | 'Start'; label: string; className?: string }) {
  const [reduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const { rive, RiveComponent } = useRive({
    src: '/rive/guest-home.riv',
    artboard,
    stateMachine: artboard,
    autoplay: !reduced,
    layout: SCENE_LAYOUT,
    onLoad: () => setReady(true),
  });
  useEffect(() => {
    if (!rive || reduced) return;
    if (paused) rive.pause();
    else rive.play();
  }, [rive, paused, reduced]);
  return (
    <div
      className={cn(
        'group/scene relative aspect-[4/3] w-full overflow-hidden rounded-[28px]',
        artboard === 'Study' || artboard === 'Start' ? 'bg-secondary' : 'bg-illus-stage',
        className,
      )}
    >
      <div role="img" aria-label={label} className="size-full">
        <RiveComponent className={cn('size-full transition-opacity duration-500', ready ? 'opacity-100' : 'opacity-0')} />
      </div>
      <button
        type="button"
        onClick={() => setPaused((v) => !v)}
        aria-label={paused ? 'Chạy hoạt ảnh' : 'Tạm dừng hoạt ảnh'}
        aria-pressed={paused}
        className="absolute right-3 bottom-3 grid size-9 place-items-center rounded-full bg-ink/60 text-ink-foreground outline-none transition-opacity hover:bg-ink focus-visible:ring-3 focus-visible:ring-ring/60 motion-reduce:hidden pointer-fine:opacity-0 pointer-fine:group-hover/scene:opacity-100 pointer-fine:focus-visible:opacity-100 pointer-fine:aria-pressed:opacity-100"
      >
        {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
      </button>
    </div>
  );
}
