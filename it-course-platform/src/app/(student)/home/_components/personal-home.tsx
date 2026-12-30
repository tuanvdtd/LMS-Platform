'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Compass, RotateCw } from 'lucide-react';
import { CatalogCourseCard } from '@/components/shared/catalog-course-card';
import { ROW_COURSE, ROW_LESSON, ScrollRow } from '@/components/shared/scroll-row';
import { CourseCardSkeleton } from '@/components/skeletons/course-card-skeleton';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getPreferences } from '@/lib/api/preferences';
import { getRecommendations } from '@/lib/api/recommendations';
import { getSkills } from '@/lib/api/skills';
import { authClient } from '@/lib/auth-client';
import { categoryHref, topicShortName } from '@/lib/category-links';
import { useEnrollmentStore } from '@/lib/enrollment-store';
import { continueLearning, fieldRows, goalTabs, nextTopics, unmeasuredTopics, withoutSeen } from '@/lib/recommendations';
import { cn } from '@/lib/utils';
import type { CourseCard } from '@/types/catalog';
import { OCCUPATION_LABEL, type Preferences } from '@/types/preferences';
import type { RecommendationGroup, RecommendedCourse } from '@/types/recommendations';
import type { SkillsOverview } from '@/types/skills';
import { Greeting, GreetingSkeleton } from './greeting';
import { LessonCard, LessonCardSkeleton } from './lesson-card';
import { SectionHead, textLink } from './section-head';
import { SkillPath, SkillPathSkeleton } from './skill-path';

const CONTINUE_LIMIT = 6;
const POPULAR_LIMIT = 8;

// Lời dẫn đứng trước tên lĩnh vực, theo slug danh mục.
const FIELD_LEAD: Record<string, string> = {
  'programming-languages': 'Làm chủ',
  'development-tools': 'Thành thạo',
  'web-development': 'Nâng tầm kỹ năng',
  'artificial-intelligence': 'Bước vào thế giới',
  'data-science': 'Khai phá tiềm năng',
};

// Khối lộ trình và gợi ý tự ẩn khi lỗi / rỗng: trang chủ vẫn còn hàng khoá nổi bật.
export function PersonalHome({ popular }: { popular: CourseCard[] }) {
  const enrollments = useEnrollmentStore((s) => s.enrollments);
  const [enrollFailed, setEnrollFailed] = useState(false);
  // undefined = đang tải, null = lỗi
  const [groups, setGroups] = useState<RecommendationGroup[] | undefined>();
  const [prefs, setPrefs] = useState<Preferences | null | undefined>();
  const [skills, setSkills] = useState<SkillsOverview | null | undefined>();
  const { data: session, isPending } = authClient.useSession();

  const loadEnrollments = useCallback(() => {
    useEnrollmentStore.getState().load().then(() => setEnrollFailed(false), () => setEnrollFailed(true));
  }, []);

  useEffect(() => {
    if (isPending) return;
    loadEnrollments();
    getRecommendations().then(setGroups, () => setGroups([]));
    getPreferences().then(setPrefs, () => setPrefs(null));
    getSkills().then(setSkills, () => setSkills(null));
  }, [isPending, loadEnrollments]);

  const loadingEnrollments = enrollments === null && !enrollFailed;
  const continuing = continueLearning(enrollments ?? []).slice(0, CONTINUE_LIMIT);
  const gap = groups?.flatMap((g) => g.courses).find((c) => c.reason.type === 'gap')?.reason;
  // Chỉ mời khi chắc chắn chưa có mục tiêu (đã tải xong preferences), tránh nháy lúc đang tải.
  // Nhóm "gần với khoá …" và khoá theo lĩnh vực không dựa vào mục tiêu: vẫn mời chọn mục tiêu để có gợi ý theo nghề/kỹ năng.
  const askGoal =
    groups?.every((g) => g.type === 'similar_content' || g.type === 'field') &&
    !!prefs &&
    !prefs.occupation &&
    prefs.topics.length === 0;

  return (
    <>
      <div className="-mb-4 empty:hidden">
        {session && prefs !== undefined
          ? <Greeting user={session.user} occupation={askGoal ? undefined : prefs?.occupation} />
          : (isPending || session) && <GreetingSkeleton />}
      </div>

      {askGoal ? (
        <section
          aria-labelledby="ask-goal-heading"
          className="flex flex-col items-start gap-3 rounded-2xl bg-(--primary-light) p-6 sm:flex-row sm:items-center"
        >
          <Compass className="size-6 shrink-0 text-primary" aria-hidden />
          <div className="flex flex-1 flex-col gap-1">
            <h2 id="ask-goal-heading" className="text-base font-bold text-foreground">Bạn muốn học gì?</h2>
            <p className="text-sm text-foreground">Chọn nghề và kỹ năng muốn học để có lộ trình và gợi ý khoá học phù hợp.</p>
          </div>
          <Link href="/onboarding?redirect=/" className={buttonVariants({ className: 'h-11' })}>Chọn mục tiêu</Link>
        </section>
      ) : skills === undefined || groups === undefined || prefs === undefined ? (
        <SkillPathSkeleton />
      ) : (
        skills && <SkillPath overview={skills} gapTopicId={gap?.type === 'gap' ? gap.topic.id : undefined} />
      )}

      {loadingEnrollments && (
        <section role="status" aria-busy="true" aria-label="Đang tải khoá đang học">
          <Skeleton className="mb-4 h-7 w-40" />
          <RowSkeleton item={ROW_LESSON} count={3}><LessonCardSkeleton /></RowSkeleton>
        </section>
      )}

      {enrollments === null && enrollFailed && (
        <section aria-labelledby="continue-heading">
          <SectionHead id="continue-heading" title="Tiếp tục học" />
          <div role="alert" className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border bg-card p-4">
            <p className="text-sm text-foreground">Không thể tải khoá đang học. Tiến độ của bạn không bị ảnh hưởng.</p>
            <Button variant="outline" onClick={loadEnrollments}><RotateCw data-icon="inline-start" />Thử lại</Button>
          </div>
        </section>
      )}

      {continuing.length > 0 && (
        <section aria-labelledby="continue-heading">
          <SectionHead id="continue-heading" title="Tiếp tục học" href="/my-learning" />
          <ScrollRow label="Tiếp tục học" item={ROW_LESSON}>
            {continuing.map((e) => <LessonCard key={e.course.id} enrollment={e} />)}
          </ScrollRow>
        </section>
      )}

      {groups === undefined && (
        <section role="status" aria-busy="true" aria-label="Đang tải gợi ý">
          <Skeleton className="mb-4 h-7 w-64" />
          <RowSkeleton item={ROW_COURSE} count={4}><CourseCardSkeleton /></RowSkeleton>
        </section>
      )}

      {groups?.map((g) => <GroupSection key={g.type} group={g} />)}

      {groups && !loadingEnrollments && (
        <FeaturedCourses
          courses={withoutSeen(popular, [...(enrollments ?? []).map((e) => e.course.id), ...groups.flatMap((g) => g.courses.map((c) => c.id))])
            .filter((c) => c.instructor.id !== session?.user.id)
            .slice(0, POPULAR_LIMIT)}
        />
      )}
    </>
  );
}

// BE không trả nhóm rỗng nên luôn có courses[0].
function groupTitle(g: RecommendationGroup) {
  const r = g.courses[0].reason;
  if (r.type === 'gap') return 'Bù lỗ hổng kỹ năng';
  if (r.type === 'next') return 'Bước tiếp theo';
  if (r.type === 'similar_content') return `Gần với khoá “${r.course.title}”`;
  return r.type === 'occupation' ? `Phổ biến cho ${OCCUPATION_LABEL[r.occupation]}` : 'Theo mục tiêu của bạn';
}

function groupSub(g: RecommendationGroup) {
  const r = g.courses[0].reason;
  if (r.type === 'next') {
    return (
      <>
        {topicShortName(r.after.name)} của bạn đạt <b className="font-semibold text-foreground">{r.pct}%</b>, đủ nền tảng để học{' '}
        {nextTopics(g.courses).join(', ')}.
      </>
    );
  }
  if (r.type !== 'gap') return undefined;
  const unmeasured = unmeasuredTopics(g.courses);
  return (
    <>
      {topicShortName(r.topic.name)} của bạn mới đạt <b className="font-semibold text-foreground">{r.pct}%</b>
      {r.blockedTopic && <>, cần nắm vững trước khi học {topicShortName(r.blockedTopic.name)}</>}.
      {unmeasured.length > 0 && (
        <>
          {' '}Bạn chưa đo {unmeasured.join(', ')}. <Link href="/skills" className={textLink}>Làm bài đánh giá</Link> để nhận gợi ý chính xác hơn.
        </>
      )}
    </>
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

function GroupSection({ group: g }: { group: RecommendationGroup }) {
  if (g.type === 'field') {
    return fieldRows(g.courses).map(({ field: f, courses }) => (
      <section key={f.slug} aria-labelledby={`field-${f.slug}`}>
        <SectionHead id={`field-${f.slug}`} title={`${FIELD_LEAD[f.slug] ?? ''} ${f.name}`.trim()} href={f.parentSlug ? categoryHref(f.parentSlug, f.slug) : categoryHref(f.slug)} />
        <CourseRow label={f.name} courses={courses} />
      </section>
    ));
  }
  const tabs = goalTabs(g.courses);
  return (
    <section aria-labelledby={`rec-${g.type}`}>
      <SectionHead id={`rec-${g.type}`} title={groupTitle(g)} sub={groupSub(g)} />
      {tabs.length > 1 ? <TopicTabs tabs={tabs} /> : <CourseRow label={groupTitle(g)} courses={g.courses} />}
    </section>
  );
}

function TopicTabs({ tabs }: { tabs: ReturnType<typeof goalTabs<RecommendedCourse>> }) {
  return (
    <Tabs defaultValue={tabs[0].topic.id} className="gap-5">
      <div className="-mx-4 -mt-2 overflow-x-auto border-b px-4 [scrollbar-width:none] md:mx-0 md:px-0">
        <TabsList variant="line" aria-label="Kỹ năng bạn đang theo dõi" className="h-11! gap-5 p-0">
          {tabs.map(({ topic }) => (
            <TabsTrigger key={topic.id} value={topic.id} className="h-full flex-none px-1 focus-visible:ring-inset after:bottom-0!">
              {topicShortName(topic.name)}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {tabs.map(({ topic, courses }) => (
        <TabsContent key={topic.id} value={topic.id}>
          <CourseRow label={`Khoá học ${topicShortName(topic.name)}`} courses={courses} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

function CourseRow({ label, courses }: { label: string; courses: RecommendedCourse[] }) {
  if (courses.length < 3) {
    return (
      <div className={cn('grid gap-4', courses.length === 2 && 'lg:grid-cols-2')}>
        {courses.map((c) => <CatalogCourseCard key={c.id} course={c} note={domainNote(c)} wide />)}
      </div>
    );
  }
  return (
    <ScrollRow label={label} item={ROW_COURSE}>
      {courses.map((c) => <CatalogCourseCard key={c.id} course={c} note={domainNote(c)} />)}
    </ScrollRow>
  );
}

function FeaturedCourses({ courses }: { courses: CourseCard[] }) {
  if (!courses.length) return null;
  return (
    <section aria-labelledby="featured-heading">
      <SectionHead id="featured-heading" title="Khoá học nổi bật" href="/courses?sort=popular" />
      <ScrollRow label="Khoá học nổi bật" item={ROW_COURSE}>
        {courses.map((c) => <CatalogCourseCard key={c.id} course={c} />)}
      </ScrollRow>
    </section>
  );
}

function RowSkeleton({ item, count, children }: { item: string; count: number; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: count }, (_, i) => <div key={i} className={`shrink-0 ${item}`}>{children}</div>)}
    </div>
  );
}
