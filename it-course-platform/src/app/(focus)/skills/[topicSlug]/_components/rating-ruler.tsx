import { MASTERY_COLOR, MASTERY_LABEL, masteryLevel, RATING_MAX, RATING_MIN, ratingPos } from '@/lib/skills';
import { cn } from '@/lib/utils';

const ZONES = [
  { level: 'weak', from: RATING_MIN, to: 1300 },
  { level: 'mid', from: 1300, to: 1500 },
  { level: 'strong', from: 1500, to: RATING_MAX },
] as const;
const width = (z: (typeof ZONES)[number]) => `${ratingPos(z.to) - ratingPos(z.from)}%`;

// from: điểm trước lượt này. to = null: chưa đo. pin: ghi số điểm ngay trên thang.
export function RatingRuler({ from = null, to, pin = false, className }: { from?: number | null; to: number | null; pin?: boolean; className?: string }) {
  const level = to === null ? null : masteryLevel(to);
  const label = level === null ? 'Thang điểm: Yếu dưới 1300, Trung bình từ 1300, Vững từ 1500' : `${to} Elo, mức ${MASTERY_LABEL[level]}`;
  return (
    <div role="img" aria-label={label} className={cn('w-full pt-2', pin && to !== null && 'pt-9', className)}>
      <div className="relative flex h-2.5 gap-1">
        {ZONES.map((z) => (
          <span
            key={z.level}
            className="rounded-full"
            style={{
              width: width(z),
              background: level === z.level ? MASTERY_COLOR[z.level] : `color-mix(in oklab, ${MASTERY_COLOR[z.level]} 24%, var(--card))`,
            }}
          />
        ))}
        {from !== null && (
          <span className="absolute top-1/2 size-3.5 -translate-1/2 rounded-full border-2 border-muted-foreground bg-card" style={{ left: `${ratingPos(from)}%` }} />
        )}
        {to !== null && (
          <span className="absolute -bottom-1 flex -translate-x-1/2 flex-col items-center" style={{ left: `${ratingPos(to)}%` }}>
            {pin && <span className="rounded-md bg-foreground px-2 py-0.5 font-mono text-sm font-semibold text-background">{to}</span>}
            <span className="h-4.5 w-1 rounded-full bg-foreground ring-2 ring-card" />
          </span>
        )}
      </div>
      <div className="mt-2.5 flex gap-1 text-center text-xs text-muted-foreground">
        {ZONES.map((z) => (
          <span key={z.level} className={cn('whitespace-nowrap', level === z.level && 'font-semibold text-foreground')} style={{ width: width(z) }}>
            {MASTERY_LABEL[z.level]}
          </span>
        ))}
      </div>
      <div className="relative h-4 font-mono text-xs text-muted-foreground">
        {ZONES.slice(1).map((z) => <span key={z.level} className="absolute -translate-x-1/2" style={{ left: `${ratingPos(z.from)}%` }}>{z.from}</span>)}
      </div>
    </div>
  );
}
