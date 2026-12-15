import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import type { ReactNode } from 'react';
import { deltaPct, fmtNum } from '@/lib/analytics';
import { cn } from '@/lib/utils';

export type ScoreStat = { label: string; value: ReactNode; note?: ReactNode };

export function Num({ children }: { children: ReactNode }) {
  return <strong className="font-bold tabular-nums">{children}</strong>;
}

export function Delta({ cur, prev, since }: { cur: number; prev: number; since: string }) {
  const d = deltaPct(cur, prev);
  if (d === undefined) return null;
  const [Icon, tone, word] = d > 0 ? [TrendingUp, 'text-success', 'Tăng'] : d < 0 ? [TrendingDown, 'text-danger', 'Giảm'] : [Minus, 'text-muted-foreground', 'Không đổi'];
  return (
    <p className={cn('flex items-start gap-1 text-xs font-medium', tone)}>
      <Icon className="mt-px size-3.5 shrink-0" aria-hidden />
      {word}
      {d !== 0 && ` ${fmtNum(Math.abs(d))}%`} so với {since}
    </p>
  );
}

function Note({ children }: { children: ReactNode }) {
  if (children == null) return null;
  return <dd>{typeof children === 'string' ? <p className="text-xs text-pretty text-muted-foreground">{children}</p> : children}</dd>;
}

export function Scorecard({ lead, main, stats }: { lead: ReactNode; main: ScoreStat; stats: ScoreStat[] }) {
  return (
    <section aria-label="Số liệu chính" className="grid overflow-hidden rounded-xl border bg-card shadow-sm lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <dl className="flex flex-col gap-1.5 p-5 sm:p-6">
        <dt className="text-sm font-semibold text-foreground">{main.label}</dt>
        <dd className="text-4xl font-extrabold tabular-nums text-foreground">{main.value}</dd>
        <Note>{main.note}</Note>
        <dd className="mt-3 border-t pt-4 text-base text-pretty text-foreground">{lead}</dd>
      </dl>
      {/* Dưới lg: lưới 2 cột, vạch ngăn là nền border lộ qua gap-px; ô lẻ cuối kéo hết hàng. */}
      <dl className="grid grid-cols-2 gap-px border-t bg-border lg:flex lg:flex-col lg:gap-0 lg:divide-y lg:border-t-0 lg:border-l lg:bg-transparent [&>:last-child:nth-child(odd)]:col-span-2">
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex flex-col gap-0.5 bg-card px-4 py-3 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-baseline lg:gap-x-4 lg:py-3.5"
          >
            <dt className="text-sm text-foreground">{s.label}</dt>
            <dd className="text-lg font-bold tabular-nums text-foreground lg:col-start-2 lg:row-span-2 lg:row-start-1">{s.value}</dd>
            <Note>{s.note}</Note>
          </div>
        ))}
      </dl>
    </section>
  );
}
