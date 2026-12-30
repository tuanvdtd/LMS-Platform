'use client';

import Link from 'next/link';
import { BookOpen, Circle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';
import { topicHref } from '@/lib/category-links';
import type { RoadmapNode } from '@/lib/roadmap';
import { MASTERY_LABEL, MASTERY_RANGE, masteryLevel } from '@/lib/skills';
import { cn } from '@/lib/utils';
import { LEVEL, SkillAction } from './skill-parts';

const STATUS = {
  strong: { label: MASTERY_LABEL.strong, ...LEVEL.strong },
  mid: { label: MASTERY_LABEL.mid, ...LEVEL.mid },
  weak: { label: MASTERY_LABEL.weak, ...LEVEL.weak },
  todo: { label: 'Chưa đo', icon: Circle, tone: 'text-muted-foreground', variant: 'secondary' },
  untested: { label: 'Chưa có bài đo', icon: BookOpen, tone: 'text-muted-foreground', variant: 'outline' },
} as const;

const statusOf = ({ skill }: RoadmapNode) => (!skill ? 'untested' : skill.rating === null ? 'todo' : masteryLevel(skill.rating));

export function RoadmapLegend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
      {([
        ['strong', MASTERY_RANGE.strong],
        ['mid', MASTERY_RANGE.mid],
        ['weak', MASTERY_RANGE.weak],
        ['todo', ''],
        ['untested', ''],
      ] as const).map(([k, note]) => {
        const { icon: Icon, label, tone } = STATUS[k];
        return <li key={k} className="flex items-center gap-1.5"><Icon className={cn('size-3.5', tone)} aria-hidden />{label}{note && ` (${note})`}</li>;
      })}
    </ul>
  );
}

const names = (nodes: RoadmapNode[]) => nodes.map((n) => n.name).join(', ');

export function RoadmapNodeButton({ node, where, requires, unlocks, compact, now, onActive }: {
  node: RoadmapNode;
  where: string;
  requires: RoadmapNode[];
  unlocks: RoadmapNode[];
  compact?: boolean;
  now: number;
  onActive?: (id: string | null) => void;
}) {
  const status = statusOf(node);
  const { label, icon: Icon, tone, variant } = STATUS[status];
  const rating = node.skill?.rating ?? null;
  const on = () => onActive?.(node.id);
  const off = () => onActive?.(null);

  return (
    <Popover>
      <PopoverTrigger
        data-node={compact ? undefined : node.id}
        onMouseEnter={on}
        onMouseLeave={off}
        onFocus={on}
        onBlur={off}
        className={cn(
          'flex items-center gap-2.5 border bg-card text-left outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:border-primary',
          compact ? 'min-h-11 gap-1.5 rounded-lg px-2.5 text-sm sm:min-h-8' : 'relative h-14 w-full rounded-xl px-3.5',
          status === 'untested' && 'border-dashed border-input',
        )}
      >
        <Icon className={cn('shrink-0', compact ? 'size-3.5' : 'size-4.5', tone)} aria-hidden />
        <span className={cn('min-w-0 truncate text-foreground', compact ? 'max-w-52' : 'flex-1 text-sm font-semibold')}>{node.name}</span>
        {compact ? (
          <>
            {rating !== null && <span className="font-mono text-xs text-muted-foreground">{rating}</span>}
            <span className="sr-only">{label}</span>
          </>
        ) : (
          <span className={cn('flex shrink-0 items-baseline gap-1.5 text-xs', tone)}>
            {label}
            {rating !== null && <span className="font-mono text-sm font-bold text-foreground">{rating}</span>}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)] gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <PopoverTitle className="text-base font-bold text-foreground">{node.name}</PopoverTitle>
            <PopoverDescription>{where}</PopoverDescription>
          </div>
          <Badge variant={variant}><Icon aria-hidden />{label}{rating !== null && ` · ${rating} Elo`}</Badge>
        </div>
        {(requires.length > 0 || unlocks.length > 0) && (
          <dl className="flex flex-col gap-1.5">
            {requires.length > 0 && <div><dt className="inline text-muted-foreground">Cần biết trước: </dt><dd className="inline text-foreground">{names(requires)}</dd></div>}
            {unlocks.length > 0 && <div><dt className="inline text-muted-foreground">Học xong thì học được: </dt><dd className="inline text-foreground">{names(unlocks)}</dd></div>}
          </dl>
        )}
        {status === 'untested' && (
          <p className="text-muted-foreground">Kỹ năng này chưa có bài đánh giá.</p>
        )}
        {(node.skill || node.courseCount > 0) ? (
          <div className="flex flex-wrap gap-2">
            {node.skill && <SkillAction t={node.skill} now={now} variant={status === 'todo' ? 'default' : 'outline'} />}
            {node.courseCount > 0 && (
              <Link href={topicHref(node.slug)} className={buttonVariants({ variant: 'outline', className: 'min-h-11 sm:min-h-9' })}>
                Xem khoá học
              </Link>
            )}
          </div>
        ) : (
          <p className="text-muted-foreground">Chưa có khoá học nào cho kỹ năng này.</p>
        )}
      </PopoverContent>
    </Popover>
  );
}
