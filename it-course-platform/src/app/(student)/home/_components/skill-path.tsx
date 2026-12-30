import Link from 'next/link';
import { ScrollRow } from '@/components/shared/scroll-row';
import { Skeleton } from '@/components/ui/skeleton';
import { topicHref, topicShortName } from '@/lib/category-links';
import { pathFocus, roadmapView } from '@/lib/roadmap';
import { MASTERY_COLOR, MASTERY_LABEL, masteryLevel } from '@/lib/skills';
import { cn } from '@/lib/utils';
import type { SkillsOverview } from '@/types/skills';
import { SectionHead } from './section-head';

const STEP = 'min-w-28 flex-1';

// Các kỹ năng bắt buộc của nhánh đang theo, theo thứ tự học. gapTopicId: kỹ năng nên bù trước, lấy từ gợi ý của BE.
export function SkillPath({ overview, gapTopicId }: { overview: SkillsOverview; gapTopicId: string | undefined }) {
  const view = roadmapView(overview, null);
  const nodes = view?.stages.flatMap((s) => s.required) ?? [];
  if (!nodes.length) return null;
  const measurable = nodes.filter((n) => n.skill);
  const measured = measurable.filter((n) => n.skill!.rating !== null).length;
  const focus = pathFocus(nodes, gapTopicId);

  return (
    <section aria-labelledby="path-heading">
      <SectionHead
        id="path-heading"
        title="Lộ trình của bạn"
        sub={measured ? `Đã đo ${measured} trên ${measurable.length} kỹ năng có bài đánh giá.` : 'Làm bài đánh giá đầu tiên để xác định năng lực hiện tại của bạn.'}
        href="/skills"
        linkLabel="Hồ sơ năng lực"
      />
      <ScrollRow ordered label="Lộ trình của bạn" item={STEP} className="gap-0" startAt={focus ? focus.index : 0}>
        {nodes.map((n, i) => {
          const rating = n.skill?.rating ?? null;
          const level = rating === null ? null : masteryLevel(rating);
          const here = focus?.index === i;
          const open = n.skill || n.courseCount > 0; // không có cả bài đo lẫn khoá thì trang topic trống
          const status = here ? focus.label : level ? MASTERY_LABEL[level] : n.skill ? 'Chưa đo' : 'Chưa có bài đo';
          return (
            <div key={n.id} className="relative">
              {i < nodes.length - 1 && <span aria-hidden className="absolute top-5.5 right-0 left-11 h-0.5 -translate-y-1/2 bg-border" />}
              <Step href={open ? topicHref(n.slug) : undefined} current={here}>
                <span
                  className={cn(
                    'grid size-11 place-items-center rounded-full border-2 bg-card font-mono text-xs font-bold text-foreground transition-colors group-[a]:group-hover:bg-primary-soft',
                    rating === null && 'border-dashed border-input',
                    here && 'ring-4 ring-primary/20',
                  )}
                  style={level ? { borderColor: MASTERY_COLOR[level] } : undefined}
                >
                  {rating === null ? <span aria-hidden className="size-1.5 rounded-full bg-muted-foreground" /> : rating}
                </span>
                <span title={n.name} className={cn('mt-2 line-clamp-2 min-h-[2lh] text-sm leading-snug group-[a]:group-hover:underline', here ? 'font-bold text-primary' : 'font-semibold text-foreground')}>
                  {topicShortName(n.name)}
                </span>
                <span className={cn('block truncate text-xs', here ? 'font-medium text-foreground' : 'text-muted-foreground')}>{status}</span>
              </Step>
            </div>
          );
        })}
      </ScrollRow>
    </section>
  );
}

function Step({ href, current, children }: { href: string | undefined; current: boolean; children: React.ReactNode }) {
  const box = 'group relative mr-3 block';
  if (!href) return <div className={box}>{children}</div>;
  return (
    <Link href={href} aria-current={current ? 'step' : undefined} className={cn(box, 'rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50')}>
      {children}
    </Link>
  );
}

export function SkillPathSkeleton() {
  return (
    <section role="status" aria-busy="true" aria-label="Đang tải lộ trình">
      <Skeleton className="h-7 w-48" />
      <Skeleton className="mt-1 mb-4 h-5 w-72 max-w-full" />
      <div className="flex overflow-hidden">
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} className={STEP}>
            <Skeleton className="size-11 rounded-full" />
            <Skeleton className="mt-2 h-9.5 w-20" />
            <Skeleton className="mt-0.5 h-3.5 w-14" />
          </div>
        ))}
      </div>
    </section>
  );
}
