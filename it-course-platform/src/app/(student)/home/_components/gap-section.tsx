'use client';

import Link from 'next/link';
import { LevelBadge } from '@/app/(student)/skills/_components/skill-parts';
import { topicHref, topicShortName } from '@/lib/category-links';
import { topicRows, unmeasuredTopics } from '@/lib/recommendations';
import type { Reason, RecommendedCourse } from '@/types/recommendations';
import { CourseRow, TopicTabs } from './course-row';
import { SectionHead, textLink } from './section-head';

type Gap = Extract<Reason, { type: 'gap' }>;

export function GapSection({ courses }: { courses: RecommendedCourse[] }) {
  const rows = topicRows(courses).map((r) => ({ courses: r.courses, gap: r.courses[0].reason as Gap }));
  const unmeasured = unmeasuredTopics(courses);
  return (
    <section aria-labelledby="rec-gap">
      <SectionHead
        id="rec-gap"
        title="Bù lỗ hổng kỹ năng"
        sub={unmeasured.length > 0 && (
          <>
            Bạn chưa đo {unmeasured.join(', ')}. <Link href="/skills" className={textLink}>Làm bài đánh giá</Link> để nhận gợi ý chính xác hơn.
          </>
        )}
      />
      {rows.length > 1
        ? <TopicTabs label="Kỹ năng cần bù" tabs={rows.map((r) => ({ topic: r.gap.topic, value: r.gap.rating, content: <GapTopic {...r} /> }))} />
        : <GapTopic {...rows[0]} named />}
    </section>
  );
}

// named: hiện tên kỹ năng khi không có tab nào nêu tên.
function GapTopic({ gap, courses, named }: { gap: Gap; courses: RecommendedCourse[]; named?: boolean }) {
  const name = topicShortName(gap.topic.name);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {named && (
          <h3 className="text-base font-bold text-foreground">
            <Link href={topicHref(gap.topic.slug)} className="underline-offset-4 hover:underline">{name}</Link>
          </h3>
        )}
        <span className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold text-foreground">{gap.rating} Elo</span>
          <LevelBadge rating={gap.rating} />
        </span>
        {gap.unlocks.length > 0 && (
          <p className="text-sm text-muted-foreground">
            Cần nắm vững trước khi học {gap.unlocks.map((t) => topicShortName(t.name)).join(', ')}.
          </p>
        )}
      </div>
      <CourseRow label={`Khoá học ${name}`} courses={courses} note={domainNote} />
    </div>
  );
}

function domainNote({ reason: r }: RecommendedCourse) {
  if (r.type !== 'gap' || !r.domains.length) return undefined;
  return (
    <p className="truncate text-xs text-secondary-foreground">
      Cần ôn: <b className="font-semibold text-foreground">{r.domains.map((d) => d.name).join(', ')}</b>
    </p>
  );
}
