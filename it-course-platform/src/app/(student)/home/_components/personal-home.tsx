'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Compass, RotateCw } from 'lucide-react';
import { EnrollmentCard } from '@/components/shared/enrollment-card';
import { CourseCardSkeleton } from '@/components/skeletons/course-card-skeleton';
import { EnrollmentCardSkeleton } from '@/components/skeletons/enrollment-skeleton';
import { Skeleton } from '@/components/ui/skeleton';
import { RecommendationCourseCard } from '@/components/shared/recommendation-course-card';
import { Button, buttonVariants } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { useEnrollmentStore } from '@/lib/enrollment-store';
import { isStaff } from '@/lib/instructor-role';
import { getPreferences } from '@/lib/api/preferences';
import { getRecommendations } from '@/lib/api/recommendations';
import { continueLearning, unmeasuredTopics, withoutSeen } from '@/lib/recommendations';
import { OCCUPATION_LABEL, type Preferences } from '@/types/preferences';
import type { RecommendationGroup } from '@/types/recommendations';
import { CatalogCourseCard, COURSE_GRID } from '@/components/shared/catalog-course-card';
import type { CourseCard } from '@/types/catalog';
import { Greeting, GreetingSkeleton } from './greeting';

const CONTINUE_LIMIT = 4;
const CONTINUE_GRID = 'grid grid-cols-1 gap-4 lg:grid-cols-2';
const textLink = 'shrink-0 rounded-sm text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50';

// Khối gợi ý tự ẩn khi lỗi / rỗng: trang chủ vẫn còn "Khoá học nổi bật".
export function PersonalHome({ popular }: { popular: CourseCard[] }) {
  const enrollments = useEnrollmentStore((s) => s.enrollments);
  const [groups, setGroups] = useState<RecommendationGroup[] | null>(null);
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [prefsFailed, setPrefsFailed] = useState(false);
  const [enrollFailed, setEnrollFailed] = useState(false);
  const { data: session, isPending } = authClient.useSession();
  const staff = isStaff(session?.user); // BE chặn tài khoản nghiệp vụ ở mọi API /me bên dưới

  const loadEnrollments = useCallback(() => {
    useEnrollmentStore.getState().load().then(() => setEnrollFailed(false), () => setEnrollFailed(true));
  }, []);

  useEffect(() => {
    if (isPending || staff) return;
    loadEnrollments();
    // Lỗi → coi như rỗng để bỏ khung giữ chỗ.
    getRecommendations().then(setGroups, () => setGroups([]));
    getPreferences().then(setPrefs, () => setPrefsFailed(true));
  }, [isPending, staff, loadEnrollments]);

  if (staff) return <FeaturedCourses courses={popular.slice(0, 8)} />;

  const continuing = continueLearning(enrollments ?? []).slice(0, CONTINUE_LIMIT);
  const featured =
    groups === null || (enrollments === null && !enrollFailed)
      ? null
      : withoutSeen(popular, [...(enrollments ?? []).map((e) => e.course.id), ...groups.flatMap((g) => g.courses.map((c) => c.id))])
          .slice(0, groups.length ? 4 : 8);
  // Chỉ mời khi chắc chắn chưa có mục tiêu (đã tải xong preferences), tránh nháy lúc đang tải.
  // Nhóm "học viên như bạn cũng học" và "gần giống khoá vừa học" chỉ dựa vào khoá đã học: vẫn mời chọn mục tiêu để có gợi ý theo nghề/kỹ năng.
  const askGoal =
    groups?.every((g) => g.type === 'because_enrolled' || g.type === 'similar_content') &&
    prefs !== null &&
    !prefs.occupation &&
    prefs.topics.length === 0;
  // BE không trả nhóm rỗng nên luôn có courses[0].
  const title = (g: RecommendationGroup) => {
    const r = g.courses[0].reason;
    if (r.type === 'gap') return 'Bù lỗ hổng kỹ năng';
    if (r.type === 'because_enrolled') return 'Học viên như bạn cũng học';
    if (r.type === 'similar_content') return `Gần giống "${r.course.title}"`;
    return r.type === 'occupation' ? `Dành cho ${OCCUPATION_LABEL[r.occupation]}` : 'Theo mục tiêu của bạn';
  };

  return (
    <>
      <div className="-mb-4 empty:hidden">
        {session && (prefs || prefsFailed)
          ? <Greeting user={session.user} occupation={prefs?.occupation} />
          : (isPending || session) && <GreetingSkeleton />}
      </div>

      {enrollments === null && !enrollFailed && (
        <section role="status" aria-busy="true" aria-label="Đang tải khoá đang học">
          <Skeleton className="mb-4 h-7 w-40" />
          <div className={CONTINUE_GRID}>
            {Array.from({ length: CONTINUE_LIMIT }, (_, i) => <EnrollmentCardSkeleton key={i} />)}
          </div>
        </section>
      )}

      {enrollments === null && enrollFailed && (
        <section aria-labelledby="continue-heading">
          <h2 id="continue-heading" className="mb-4 text-xl font-bold text-foreground">Tiếp tục học</h2>
          <div role="alert" className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border bg-card p-4">
            <p className="text-sm text-foreground">Chưa tải được khoá đang học. Tiến độ của bạn vẫn được giữ.</p>
            <Button variant="outline" onClick={loadEnrollments}><RotateCw data-icon="inline-start" />Thử lại</Button>
          </div>
        </section>
      )}

      {continuing.length > 0 && (
        <section aria-labelledby="continue-heading">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="continue-heading" className="text-xl font-bold text-foreground">Tiếp tục học</h2>
            <Link
              href="/my-learning"
              className={`flex items-center gap-1 ${textLink}`}
            >
              Xem tất cả <ChevronRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          <ul className={CONTINUE_GRID}>
            {continuing.map((e) => <EnrollmentCard key={e.course.id} enrollment={e} />)}
          </ul>
        </section>
      )}

      {askGoal && (
        <section
          aria-labelledby="ask-goal-heading"
          className="flex flex-col items-start gap-3 rounded-2xl bg-(--primary-light) p-6 sm:flex-row sm:items-center"
        >
          <Compass className="size-6 shrink-0 text-primary" aria-hidden />
          <div className="flex flex-1 flex-col gap-1">
            <h2 id="ask-goal-heading" className="text-base font-bold text-foreground">Bạn muốn học gì?</h2>
            <p className="text-sm text-foreground">Chọn nghề và kỹ năng muốn học để nhận gợi ý khoá học phù hợp.</p>
          </div>
          <Link href="/onboarding" className={buttonVariants({ className: 'h-11' })}>Chọn mục tiêu</Link>
        </section>
      )}

      {groups === null && (
        <section role="status" aria-busy="true" aria-label="Đang tải gợi ý">
          <Skeleton className="mb-4 h-7 w-64" />
          <div className={COURSE_GRID}>
            {Array.from({ length: 4 }, (_, i) => <CourseCardSkeleton key={i} />)}
          </div>
        </section>
      )}

      {groups?.map((g) => {
        const unmeasured = unmeasuredTopics(g.courses);
        return (
          <section key={g.type} aria-labelledby={`rec-${g.type}`}>
            <h2 id={`rec-${g.type}`} className="mb-4 text-xl font-bold text-foreground">{title(g)}</h2>
            {unmeasured.length > 0 && (
              <p className="-mt-2 mb-4 text-sm text-muted-foreground">
                Bạn chưa đo {unmeasured.join(', ')}.{' '}
                <Link
                  href="/skills"
                  className="rounded-sm font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  Làm bài đánh giá
                </Link>{' '}
                để nhận gợi ý chính xác hơn.
              </p>
            )}
            <div className={COURSE_GRID}>
              {g.courses.map((c) => <RecommendationCourseCard key={c.id} course={c} />)}
            </div>
          </section>
        );
      })}

      {featured && <FeaturedCourses courses={featured} />}
    </>
  );
}

function FeaturedCourses({ courses }: { courses: CourseCard[] }) {
  if (!courses.length) return null;
  return (
    <section aria-labelledby="featured-courses-heading">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="featured-courses-heading" className="text-xl font-bold text-foreground">Khoá học nổi bật</h2>
        <Link href="/courses?sort=popular" className={`flex items-center gap-1 ${textLink}`}>
          Xem tất cả <ChevronRight className="size-3.5" aria-hidden />
        </Link>
      </div>
      <div className={COURSE_GRID}>
        {courses.map((c) => <CatalogCourseCard key={c.id} course={c} />)}
      </div>
    </section>
  );
}
