import Link from 'next/link';
import { ArrowDown, ArrowUp, CircleAlert, CircleCheck, CircleDot, Minus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { fmt, fmtDate } from '@/lib/date';
import { fold } from '@/lib/search-highlight';
import { MASTERY_COLOR, MASTERY_LABEL, MASTERY_RANGE, formatWait, isWaiting, masteryLevel, ratingPos } from '@/lib/skills';
import { cn } from '@/lib/utils';
import type { SkillTopic, SkillsOverview } from '@/types/skills';

export const LEVEL = {
  strong: { variant: 'success', icon: CircleCheck, tone: 'text-success' },
  mid: { variant: 'warning', icon: CircleDot, tone: 'text-warning' },
  weak: { variant: 'danger', icon: CircleAlert, tone: 'text-danger' },
} as const;

export const matches = (t: SkillTopic, q: string) => fold(`${t.name} ${t.category ?? ''}`).includes(fold(q.trim()));

export function LevelBadge({ rating }: { rating: number | null }) {
  if (rating === null) return <span className="text-sm text-muted-foreground">Chưa đo</span>;
  const level = masteryLevel(rating);
  const { variant, icon: Icon } = LEVEL[level];
  return <Badge variant={variant}><Icon aria-hidden />{MASTERY_LABEL[level]}</Badge>;
}

const BARS_WIDE = 8;
const BARS_NARROW = 5;

// Mỗi lần làm bài là một cột, cũ bên trái; lần mới nhất đậm, các lần trước nhạt.
export function AttemptBars({ name, points }: { name: string; points: SkillsOverview['history'] }) {
  const total = points.length;
  const shown = points.slice(-BARS_WIDE);
  return (
    <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
      <ol aria-label={`Các lần làm bài ${name}`} className="flex gap-1">
        {shown.map((p, i) => {
          const last = i === shown.length - 1;
          return (
            <li
              key={p.at}
              title={`${fmtDate(p.at)}: ${p.rating} Elo`}
              className={cn('flex w-9 flex-col items-center gap-1 lg:w-12', i < shown.length - BARS_NARROW && 'max-lg:hidden')}
            >
              <span className={cn('font-mono text-xs', last ? 'font-bold text-foreground' : 'text-muted-foreground')}>{p.rating}</span>
              <span className="flex h-10 w-5 items-end overflow-hidden rounded-sm bg-secondary lg:h-12 lg:w-7" aria-hidden>
                <span
                  className={cn('w-full rounded-t-sm', !last && 'opacity-50')}
                  style={{ height: `${ratingPos(p.rating)}%`, background: MASTERY_COLOR[masteryLevel(p.rating)] }}
                />
              </span>
              <time dateTime={p.at} className="text-xs text-muted-foreground tabular-nums">{fmt(p.at, 'dd/MM')}</time>
            </li>
          );
        })}
      </ol>
      {total > BARS_NARROW && (
        <p className={cn('text-xs text-muted-foreground', total <= BARS_WIDE && 'lg:hidden')}>
          <span className="lg:hidden">{BARS_NARROW}</span><span className="max-lg:hidden">{BARS_WIDE}</span> lần gần nhất trong {total} lần
        </p>
      )}
    </div>
  );
}

export function LevelLegend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {(['weak', 'mid', 'strong'] as const).map((level) => (
        <li key={level} className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-xs" style={{ background: MASTERY_COLOR[level] }} aria-hidden />
          {MASTERY_LABEL[level]} {MASTERY_RANGE[level]}
        </li>
      ))}
    </ul>
  );
}

export function Change({ value }: { value: number }) {
  const Icon = value > 0 ? ArrowUp : value < 0 ? ArrowDown : Minus;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap tabular-nums',
        value > 0 ? 'text-success' : value < 0 ? 'text-danger' : 'text-muted-foreground',
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {value === 0 ? 'Bằng lần trước' : `${value > 0 ? 'Tăng' : 'Giảm'} ${Math.abs(value)} điểm`}
    </span>
  );
}

export function SkillAction({
  t,
  now,
  variant = 'outline',
}: {
  t: SkillTopic;
  now: number;
  variant?: 'default' | 'outline';
}) {
  const cls = 'min-h-11 min-w-24 shrink-0 sm:min-h-9';
  if (isWaiting(t, now)) {
    const label = formatWait(new Date(t.nextAvailableAt!).getTime() - now);
    const why = 'Có thể làm lại sau 24 giờ kể từ khi bắt đầu lần gần nhất';
    return (
      <Button locked variant="outline" className={cls} title={why} aria-label={`${label}: ${t.name}. ${why}`}>
        {label}
      </Button>
    );
  }
  const label = t.inProgressAttemptId ? 'Làm tiếp' : t.rating === null ? 'Làm bài' : 'Làm lại';
  return (
    <Link href={`/skills/${t.slug}`} aria-label={`${label}: ${t.name}`} className={buttonVariants({ variant, className: cls })}>
      {label}
    </Link>
  );
}

export const NoMatch = ({ q }: { q: string }) => (
  <p role="status" className="py-8 text-center text-sm text-muted-foreground">Không có kỹ năng nào khớp với “{q.trim()}”.</p>
);
