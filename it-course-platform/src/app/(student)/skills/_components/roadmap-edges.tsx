'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { SkillEdge } from '@/types/skills';

type Line = { key: string; from: string; to: string; d: string };
type Box = { i: number; l: number; r: number; t: number; b: number; y: number };

// Khe ngang gần hai đầu nhất trong cột bị băng qua, để đường nối không chui sau một ô rồi trông như đi ra từ ô đó.
function laneY(column: Box[], a: Box, b: Box) {
  const lanes = column.map((c, i) => (i ? (column[i - 1].b + c.t) / 2 : c.t - 9));
  const cost = (y: number) => Math.abs(y - a.y) + Math.abs(y - b.y);
  return lanes.reduce((best, y) => (cost(y) < cost(best) ? y : best));
}

// Vị trí ô do trình duyệt xếp, nên đo lại mỗi khi khung đổi kích thước rồi mới vẽ đường nối.
// Khác cột: nối cạnh phải sang cạnh trái, cách một cột thì đi qua khe giữa các ô. Cùng cột: ô liền dưới thì nối thẳng, xa hơn thì vòng bên trái.
export function RoadmapEdges({ edges, active }: { edges: SkillEdge[]; active: string | null }) {
  const ref = useRef<SVGSVGElement>(null);
  const [lines, setLines] = useState<Line[]>([]);

  useEffect(() => {
    const root = ref.current?.parentElement;
    if (!root) return;
    const draw = () => {
      const base = root.getBoundingClientRect();
      const boxes = new Map<string, Box>(
        [...root.querySelectorAll<HTMLElement>('[data-node]')].map((el, i) => {
          const r = el.getBoundingClientRect();
          return [el.dataset.node!, { i, l: r.left - base.left, r: r.right - base.left, t: r.top - base.top, b: r.bottom - base.top, y: r.top - base.top + r.height / 2 }];
        }),
      );
      setLines(
        edges.flatMap(({ requiresId: from, topicId: to }) => {
          const a = boxes.get(from), b = boxes.get(to);
          if (!a || !b) return [];
          let d: string;
          const between = [...boxes.values()].filter((c) => c.l > a.r && c.r < b.l);
          if (between.length) {
            const y = laneY(between, a, b);
            const { l, r } = between[0];
            const m1 = (a.r + l) / 2, m2 = (r + b.l) / 2;
            d = `M${a.r} ${a.y} C${m1} ${a.y} ${m1} ${y} ${l} ${y} H${r} C${m2} ${y} ${m2} ${b.y} ${b.l - 2} ${b.y}`;
          } else if (b.l > a.r) {
            const mid = (a.r + b.l) / 2;
            d = `M${a.r} ${a.y} C${mid} ${a.y} ${mid} ${b.y} ${b.l - 2} ${b.y}`;
          } else if (b.i === a.i + 1) {
            const x = (a.l + a.r) / 2;
            d = `M${x} ${a.b} V${b.t - 2}`;
          } else {
            const x = a.l - 18;
            d = `M${a.l} ${a.y} C${x} ${a.y} ${x} ${a.y} ${x} ${a.y + 14} V${b.y - 14} C${x} ${b.y} ${x} ${b.y} ${b.l - 2} ${b.y}`;
          }
          return [{ key: `${from}-${to}`, from, to, d }];
        }),
      );
    };
    const ro = new ResizeObserver(draw);
    ro.observe(root);
    return () => ro.disconnect();
  }, [edges]);

  const isOn = (l: Line) => l.from === active || l.to === active;
  return (
    <svg ref={ref} className="pointer-events-none absolute inset-0 size-full max-lg:hidden" aria-hidden>
      <defs>
        {(['off', 'on'] as const).map((k) => (
          <marker key={k} id={`roadmap-arrow-${k}`} viewBox="0 0 8 8" refX={7} refY={4} markerWidth={8} markerHeight={8} markerUnits="userSpaceOnUse" orient="auto">
            <path d="M1 1 L7 4 L1 7" fill="none" strokeWidth={1.5} className={k === 'on' ? 'stroke-primary' : 'stroke-muted-foreground'} />
          </marker>
        ))}
      </defs>
      {[...lines].sort((a, b) => Number(isOn(a)) - Number(isOn(b))).map((l) => {
        const on = isOn(l);
        return (
          <path
            key={l.key}
            d={l.d}
            fill="none"
            strokeWidth={on ? 2 : 1.5}
            markerEnd={`url(#roadmap-arrow-${on ? 'on' : 'off'})`}
            className={cn('transition-[stroke] duration-150', on ? 'stroke-primary' : 'stroke-muted-foreground/50')}
          />
        );
      })}
    </svg>
  );
}
