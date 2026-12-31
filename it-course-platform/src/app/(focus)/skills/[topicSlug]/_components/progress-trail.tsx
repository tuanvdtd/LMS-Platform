import { Flag } from 'lucide-react';
import { LogoMark } from '@/components/shared/logo-mark';
import { trailPoint } from '@/lib/skills';
import { cn } from '@/lib/utils';

type Point = { x: number; y: number };
const line = (pts: Point[]) => pts.map((p) => `${p.x},${100 - p.y}`).join(' ');

// Tiến độ là đường lên núi: done câu đã qua, dấu Aolumi đứng ở câu đang làm.
export function ProgressTrail({ done, total }: { done: number; total: number }) {
  const pts = Array.from({ length: total }, (_, i) => trailPoint(i, total));
  const here = pts[done];
  const top = pts[total - 1];
  return (
    <div role="progressbar" aria-label={`Đã làm ${done} trên ${total} câu`} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className="relative h-14 shrink-0 overflow-x-clip sm:h-24">
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <polygon points="0,100 0,82 14,60 24,76 38,44 52,66 68,30 80,50 97,8 100,16 100,100" className="fill-primary/10" />
        <polygon points={`0,100 0,${100 - pts[0].y} ${line(pts)} 100,${100 - top.y} 100,100`} className="fill-primary/15" />
        <polyline points={line(pts)} fill="none" vectorEffect="non-scaling-stroke" strokeWidth={2} className="stroke-primary/30" />
        <polyline points={line(pts.slice(0, done + 1))} fill="none" vectorEffect="non-scaling-stroke" strokeWidth={3} className="stroke-primary" />
      </svg>
      {pts.map((p, i) => (
        <span
          key={i}
          aria-hidden
          className={cn('absolute size-2 -translate-x-1/2 translate-y-1/2 rounded-full border-2 max-sm:hidden', i < done ? 'border-primary bg-primary' : 'border-primary/40 bg-card')}
          style={{ left: `${p.x}%`, bottom: `${p.y}%` }}
        />
      ))}
      <Flag aria-hidden className="absolute size-6 -translate-y-1 fill-brand-accent text-brand-accent max-sm:hidden" style={{ left: `${top.x}%`, bottom: `${top.y}%` }} />
      <span
        aria-hidden
        className="absolute grid size-9 -translate-x-1/2 place-items-center rounded-full border-2 border-primary bg-card shadow-md transition-[left,bottom] duration-500 ease-out motion-reduce:transition-none"
        style={{ left: `clamp(1.375rem, ${here.x}%, 100% - 1.375rem)`, bottom: `calc(${here.y}% + 6px)` }}
      >
        <LogoMark className="h-4.5" />
      </span>
    </div>
  );
}
