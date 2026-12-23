'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Compass, RotateCw } from 'lucide-react';
import { CatalogCourseCard } from '@/components/shared/catalog-course-card';
import { ROW_COURSE, ROW_LESSON, ScrollRow } from '@/components/shared/scroll-row';
import { CourseCardSkeleton } from '@/components/skeletons/course-card-skeleton';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { getPreferences } from '@/lib/api/preferences';
import { getRecommendations } from '@/lib/api/recommendations';
import { getSkills } from '@/lib/api/skills';
import { authClient } from '@/lib/auth-client';
import { topicShortName } from '@/lib/category-links';
import { useEnrollmentStore } from '@/lib/enrollment-store';
import { isStaff } from '@/lib/instructor-role';
import { continueLearning, unmeasuredTopics, withoutSeen } from '@/lib/recommendations';
import { cn } from '@/lib/utils';
import type { CourseCard } from '@/types/catalog';
import { OCCUPATION_LABEL, type Preferences } from '@/types/preferences';
import type { RecommendationGroup } from '@/types/recommendations';
import type { SkillsOverview } from '@/types/skills';
import { Greeting, GreetingSkeleton } from './greeting';
import { LessonCard, LessonCardSkeleton } from './lesson-card';
import { SectionHead, textLink } from './section-head';
import { SkillPath, SkillPathSkeleton } from './skill-path';

const CONTINUE_LIMIT = 6;
const POPULAR_LIMIT = 8;

// Khối lộ trình và gợi ý tự ẩn khi lỗi / rỗng: trang chủ vẫn còn hàng khoá nổi bật.
export function PersonalHome({ popular }: { popular: CourseCard[] }) {
  const enrollments = useEnrollmentStore((s) => s.enrollments);
  const [enrollFailed, setEnrollFailed] = useState(false);
  // undefined = đang tải, null = lỗi
  const [groups, setGroups] = useState<RecommendationGroup[] | undefined>();
  const [prefs, setPrefs] = useState<Preferences | null | undefined>();
  const [skills, setSkills] = useState<SkillsOverview | null | undefined>();
  const { data: session, isPending } = authClient.useSession();
  const staff = isStaff(session?.user); // BE chặn tài khoản nghiệp vụ ở mọi API /me bên dưới

  const loadEnrollments = useCallback(() => {
    useEnrollmentStore.getState().load().then(() => setEnrollFailed(false), () => setEnrollFailed(true));
  }, []);

  useEffect(() => {
    if (isPending || staff) return;
    loadEnrollments();
    getRecommendations().then(setGroups, () => setGroups([]));
    getPreferences().then(setPrefs, () => setPrefs(null));
    getSkills().then(setSkills, () => setSkills(null));
  }, [isPending, staff, loadEnrollments]);

  if (staff) return <FeaturedCourses courses={popular.slice(0, POPULAR_LIMIT)} />;

  const loadingEnrollments = enrollments === null && !enrollFailed;
  const continuing = continueLearning(enrollments ?? []).slice(0, CONTINUE_LIMIT);
  const gap = groups?.flatMap((g) => g.courses).find((c) => c.reason.type === 'gap')?.reason;
  // Chỉ mời khi chắc chắn chưa có mục tiêu (đã tải xong preferences), tránh nháy lúc đang tải.
  // Nhóm "gần với khoá …" chỉ dựa vào khoá đã học: vẫn mời chọn mục tiêu để có gợi ý theo nghề/kỹ năng.
  const askGoal =
    groups?.every((g) => g.type === 'similar_content') &&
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
  if (r.type === 'similar_content') return `Gần với khoá “${r.course.title}”`;
  return r.type === 'occupation' ? `Phổ biến cho ${OCCUPATION_LABEL[r.occupation]}` : 'Theo mục tiêu của bạn';
}

function groupSub(g: RecommendationGroup) {
  const r = g.courses[0].reason;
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

function GroupSection({ group: g }: { group: RecommendationGroup }) {
  return (
    <section aria-labelledby={`rec-${g.type}`}>
      <SectionHead id={`rec-${g.type}`} title={groupTitle(g)} sub={groupSub(g)} />
      {g.courses.length < 3 ? (
        <div className={cn('grid gap-4', g.courses.length === 2 && 'lg:grid-cols-2')}>
          {g.courses.map((c) => <CatalogCourseCard key={c.id} course={c} wide />)}
        </div>
      ) : (
        <ScrollRow label={groupTitle(g)} item={ROW_COURSE}>
          {g.courses.map((c) => <CatalogCourseCard key={c.id} course={c} />)}
        </ScrollRow>
      )}
    </section>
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
