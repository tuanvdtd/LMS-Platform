import { BookCheck, Briefcase, Sparkles, Target } from 'lucide-react';
import { topicShortName } from '@/lib/category-links';
import { CatalogCourseCard } from '@/components/shared/catalog-course-card';
import { MASTERY_COLOR, MASTERY_LABEL, masteryLevel } from '@/lib/skills';
import { OCCUPATION_LABEL } from '@/types/preferences';
import type { Reason, RecommendedCourse } from '@/types/recommendations';

const B = ({ children }: { children: React.ReactNode }) => <b className="font-semibold text-foreground">{children}</b>;

function SkillMeter({ topic, pct }: { topic: string; pct: number }) {
  const level = masteryLevel(pct);
  return (
    <div className="mt-2">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="truncate font-semibold text-foreground">{topic}</span>
        <span className="shrink-0 text-foreground">
          <span className="font-mono font-semibold tabular-nums">{pct}%</span> · {MASTERY_LABEL[level]}
        </span>
      </div>
      <div
        role="meter"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${topic}: ${pct}%, ${MASTERY_LABEL[level]}`}
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-background"
      >
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: MASTERY_COLOR[level] }} />
      </div>
    </div>
  );
}

function ReasonBody({ reason }: { reason: Reason }) {
  if (reason.type === 'gap')
    return (
      <>
        <p className="text-xs text-secondary-foreground">
          {reason.blockedTopic ? <>Nên vững trước khi học <B>{topicShortName(reason.blockedTopic.name)}</B></> : 'Gợi ý vì kỹ năng này của bạn còn thấp'}
        </p>
        <SkillMeter topic={topicShortName(reason.topic.name)} pct={reason.pct} />
      </>
    );
  const [Icon, text] =
    reason.type === 'because_enrolled'
      ? [BookCheck, <>Vì bạn đã học <B>{reason.course.title}</B></>]
      : reason.type === 'similar_content'
        ? [Sparkles, <>Nội dung gần với <B>{reason.course.title}</B></>]
        : reason.type === 'goal'
          ? [Target, <>Bạn đang theo dõi <B>{topicShortName(reason.topic.name)}</B></>]
          : [Briefcase, <>Phổ biến với <B>{OCCUPATION_LABEL[reason.occupation]}</B>{reason.topics.length > 0 && <> · {reason.topics.map((t) => topicShortName(t.name)).join(', ')}</>}</>];
  return (
    <p className="flex items-start gap-2 text-xs/relaxed text-secondary-foreground">
      <Icon className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
      <span className="line-clamp-2">{text}</span>
    </p>
  );
}

// Thẻ catalog có khối lý do gợi ý ngay dưới ảnh. Cao tối thiểu bằng khối có thanh năng lực để thẻ cùng hàng thẳng nhau.
export function RecommendationCourseCard({ course }: { course: RecommendedCourse }) {
  return (
    <CatalogCourseCard
      course={course}
      note={
        <div className="rounded-lg bg-muted p-3 sm:min-h-[4.75rem]">
          <ReasonBody reason={course.reason} />
        </div>
      }
    />
  );
}
