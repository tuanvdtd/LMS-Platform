'use client';

import { useEffect, useState } from 'react';
import { Alignment, Fit, Layout, RuntimeLoader, useRive } from '@rive-app/react-canvas-lite';
import { cn } from '@/lib/utils';

RuntimeLoader.setWasmUrl('/rive/rive.wasm');

const LAYOUT = new Layout({ fit: Fit.Contain, alignment: Alignment.Center });
// Tâm mặt Lumi trên artboard Studio 600×460, để tính hướng nhìn.
const FACE = { x: 288 / 600, y: 318 / 460 };
const isReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Giảm chuyển động: không autoplay (khung đầu là cảnh đầy đủ), không theo chuột. paused: người xem tự dừng cảnh lặp.
export function StudioLumi({ cta, paused, className }: { cta: boolean; paused: boolean; className?: string }) {
  const [reduced] = useState(isReduced);
  const [ready, setReady] = useState(false);
  const { rive, canvas, RiveComponent } = useRive({
    src: '/rive/teach.riv',
    artboard: 'Studio',
    stateMachines: 'Studio',
    autoplay: !reduced,
    layout: LAYOUT,
    onLoad: () => setReady(true),
  });

  useEffect(() => {
    if (!rive || !canvas || reduced) return;
    const inputs = rive.stateMachineInputs('Studio') ?? [];
    const [lookX, lookY] = ['lookX', 'lookY'].map((n) => inputs.find((i) => i.name === n));
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let raf = 0;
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
      const k = Math.min(1, d / 360);
      target.x = (dx / d) * k;
      target.y = (dy / d) * k;
      if (!raf) raf = requestAnimationFrame(step);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [rive, canvas, reduced]);

  useEffect(() => {
    const input = rive?.stateMachineInputs('Studio')?.find((i) => i.name === 'cta');
    if (input) input.value = cta;
  }, [rive, cta]);

  useEffect(() => {
    if (!rive || reduced) return;
    if (paused) rive.pause();
    else rive.play();
  }, [rive, paused, reduced]);

  return (
    <div aria-hidden className={cn('transition-opacity duration-500', ready ? 'opacity-100' : 'opacity-0', className)}>
      <RiveComponent />
    </div>
  );
}

// Lumi đạo diễn cầm loa (state machine "Action"): phase "ready" chờ, "go" hô một lần rồi giữ tư thế cuối,
// "final" vào thẳng tư thế cuối rồi dừng vẽ (khối không diễn, hoặc giảm chuyển động).
export function ActionLumi({ phase, className }: { phase: 'ready' | 'go' | 'final'; className?: string }) {
  const [ready, setReady] = useState(false);
  const { rive, RiveComponent } = useRive({
    src: '/rive/teach.riv',
    artboard: 'Action',
    stateMachines: 'Action',
    autoplay: true,
    layout: LAYOUT,
    onLoad: () => setReady(true),
  });

  useEffect(() => {
    const inputs = rive?.stateMachineInputs('Action');
    if (!rive || !inputs) return;
    if (phase === 'go') inputs.find((i) => i.name === 'go')?.fire();
    if (phase !== 'final') return;
    const still = inputs.find((i) => i.name === 'still');
    if (still) still.value = 1;
    const t = window.setTimeout(() => rive.pause(), 300);
    return () => window.clearTimeout(t);
  }, [rive, phase]);

  return (
    <div aria-hidden className={cn('transition-opacity duration-300', ready ? 'opacity-100' : 'opacity-0', className)}>
      <RiveComponent />
    </div>
  );
}
