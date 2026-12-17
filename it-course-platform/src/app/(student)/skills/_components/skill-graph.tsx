import Link from 'next/link';
import { MASTERY_COLOR, MASTERY_LABEL, layoutSkillGraph, masteryLevel } from '@/lib/skills';
import { cn } from '@/lib/utils';
import type { SkillEdge, SkillTopic } from '@/types/skills';

const H = 68, GY = 16, GAP = 0.4;

// Toạ độ ngang tính theo % để sơ đồ giãn hết bề ngang khung; đường nối vẽ trong cùng hệ 0–100.
export function SkillGraph({ topics, edges, nextId }: { topics: SkillTopic[]; edges: SkillEdge[]; nextId?: string }) {
  const pos = new Map(layoutSkillGraph(topics.map((t) => t.id), edges).map((p) => [p.id, p]));
  const layers = Math.max(...[...pos.values()].map((p) => p.layer)) + 1;
  const rows = Math.max(...[...pos.values()].map((p) => p.row)) + 1;
  const w = 100 / (layers * (1 + GAP) - GAP);
  const height = rows * (H + GY) - GY;
  const at = (id: string) => ({ x: pos.get(id)!.layer * w * (1 + GAP), y: pos.get(id)!.row * (H + GY) });

  return (
    <div className="-m-1 overflow-x-auto p-1">
      <div className="relative" style={{ height, minWidth: layers * 246 }}>
        <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
          {edges.filter((e) => pos.has(e.topicId) && pos.has(e.requiresId)).map((e) => {
            const a = at(e.requiresId), b = at(e.topicId);
            const x1 = a.x + w, y1 = a.y + H / 2, y2 = b.y + H / 2, mx = (x1 + b.x) / 2;
            return (
              <path key={`${e.requiresId}-${e.topicId}`} d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${b.x} ${y2}`}
                fill="none" stroke="var(--input)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            );
          })}
        </svg>
        {topics.map((t) => {
          const { x, y } = at(t.id);
          const level = t.pct === null ? null : masteryLevel(t.pct);
          const isNext = t.id === nextId;
          const status = level
            ? <>{t.pct}%<span className="max-xl:sr-only"> · {MASTERY_LABEL[level]}</span></>
            : isNext ? 'Nên đo tiếp' : 'Chưa đo';
          return (
            <Link
              key={t.id}
              href={`/skills/${t.slug}`}
              className={cn(
                'absolute flex flex-col justify-center gap-2 rounded-xl border bg-card px-4 outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50',
                isNext && 'border-primary bg-primary-soft',
                !level && !isNext && 'border-dashed border-input',
              )}
              style={{ left: `${x}%`, top: y, width: `${w}%`, height: H }}
            >
              <span className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-semibold text-foreground">{t.name}</span>
                <span className={cn('shrink-0 text-xs', isNext ? 'font-semibold text-primary' : 'text-muted-foreground')}>{status}</span>
              </span>
              {level && (
                <span className="h-1.5 overflow-hidden rounded-full bg-secondary" aria-hidden>
                  <span className="block h-full rounded-full" style={{ width: `${t.pct}%`, background: MASTERY_COLOR[level] }} />
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
