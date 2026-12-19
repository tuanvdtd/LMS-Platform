import Link from 'next/link';
import { BadgeCheck, BookOpen, Check, ChevronRight, Globe, RefreshCw, Signal, Users } from 'lucide-react';
import { MessageButton } from '@/components/messages/message-button';
import { CatalogCourseCard } from '@/components/shared/catalog-course-card';
import { RatingStars } from '@/components/shared/product-ui';
import { ReportButton } from '@/components/shared/report-button';
import { ScrollRow } from '@/components/shared/scroll-row';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { categoryHref } from '@/lib/category-links';
import { fmtDate } from '@/lib/date';
import { initials } from '@/lib/initials';
import { cn } from '@/lib/utils';
import type { CourseCard, CourseDetail, CurriculumSection } from '@/types/catalog';
import { LANGUAGE_LABEL, SKILL_LEVEL_LABEL } from '@/types/instructor-course';
import type { PublicProfile } from '@/types/profile';
import { AdminCourseActions } from './admin-course-actions';
import { BuyCard } from './buy-card';
import { CourseDescription } from './course-description';
import { CourseReviews } from './course-reviews';
import { CourseViewTracker } from './course-view-tracker';
import { CurriculumAccordion } from './curriculum-accordion';
import { MySkills } from './my-skills';
import { SectionNav } from './section-nav';

type Props = { course: CourseDetail; sections: CurriculumSection[]; instructor: PublicProfile | null };

const focusRing = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';
const h2 = 'text-xl font-bold text-balance text-foreground';
const anchor = 'scroll-mt-32';

export default function CourseDetailView({ course, sections, instructor }: Props) {
  const hasFit = course.targetAudience.length + course.requirements.length + course.topics.length > 0;
  // Khoá chưa ai đánh giá thì khối đánh giá chỉ là ô trống nên mục lục không liệt kê.
  const nav = [
    course.learningObjectives.length > 0 && { id: 'tong-quan', label: 'Bạn sẽ học được' },
    hasFit && { id: 'phu-hop', label: 'Có hợp với bạn?' },
    { id: 'noi-dung', label: 'Nội dung' },
    course.description && { id: 'mo-ta', label: 'Mô tả' },
    { id: 'giang-vien', label: 'Giảng viên' },
    course.ratingCount > 0 && { id: 'danh-gia', label: `Đánh giá (${course.ratingCount.toLocaleString('vi-VN')})` },
  ].filter((x) => !!x);
  return (
    <div className="min-h-screen bg-background">
      <CourseViewTracker courseId={course.id} />
      <div className="relative">
        <div className="bg-ink text-white">
          <div className="mx-auto flex max-w-screen-xl flex-col gap-3 px-4 py-8 lg:py-10 lg:pr-[408px]">
            <Breadcrumb course={course} />
            <h1 className="text-2xl leading-tight font-bold text-balance break-words md:text-4xl">{course.title}</h1>
            {course.subtitle && <p className="text-base text-pretty text-white/80 md:text-lg">{course.subtitle}</p>}
            <SocialProof course={course} />
            <MetaLine course={course} instructor={instructor} />
            <AdminCourseActions courseId={course.id} />
          </div>
        </div>

        {/* Khối mua: mobile nằm ngay dưới hero; desktop phủ lên hero và dính phải khi cuộn */}
        <div className="px-4 pt-6 lg:pointer-events-none lg:absolute lg:inset-0 lg:p-0">
          <div className="mx-auto flex h-full max-w-screen-xl justify-end lg:px-4 lg:pt-10 lg:pb-12">
            <aside aria-label="Mua khoá học" className="w-full lg:pointer-events-auto lg:w-[360px]">
              <BuyCard course={course} sections={sections} />
            </aside>
          </div>
        </div>

        <div className="mx-auto max-w-screen-xl px-4 pb-12 lg:pr-[408px]">
          <SectionNav items={nav} />
          <div className="flex flex-col gap-12 pt-8">
            {course.learningObjectives.length > 0 && (
              <section id="tong-quan" className={anchor}>
                <h2 className={cn(h2, 'mb-4')}>Bạn sẽ học được</h2>
                <Objectives items={course.learningObjectives} />
              </section>
            )}
            {hasFit && (
              <section id="phu-hop" className={cn('rounded-2xl bg-(--primary-light) p-5 sm:p-7', anchor)}>
                <h2 className={cn(h2, 'mb-5')}>Khoá này có hợp với bạn?</h2>
                <Fit course={course} />
                <MySkills topics={course.topics} />
              </section>
            )}
            <section id="noi-dung" className={anchor}>
              {sections.length > 0 ? (
                <CurriculumAccordion slug={course.slug} courseId={course.id} sections={sections} />
              ) : (
                <>
                  <h2 className={cn(h2, 'mb-3')}>Nội dung khoá học</h2>
                  <p className="text-sm text-muted-foreground">Chưa tải được nội dung khoá học.</p>
                </>
              )}
            </section>
            {course.description && (
              <section id="mo-ta" className={anchor}>
                <h2 className={cn(h2, 'mb-4')}>Mô tả</h2>
                <CourseDescription text={course.description} />
              </section>
            )}
            <section id="giang-vien" className={anchor}>
              <h2 className={cn(h2, 'mb-4')}>Giảng viên</h2>
              <Instructor course={course} instructor={instructor} />
            </section>
            <CourseReviews slug={course.slug} instructorId={course.instructor.id} />
            <ReportButton targetType="course" targetId={course.id} ownerId={course.instructor.id} className="self-start" />
          </div>
        </div>
      </div>
      <Related course={course} />
    </div>
  );
}

function Breadcrumb({ course }: { course: CourseDetail }) {
  const { category } = course;
  if (!category) return null;
  const crumbs = category.parent
    ? [
        { label: category.parent.name, href: categoryHref(category.parent.slug) },
        { label: category.name, href: categoryHref(category.parent.slug, category.slug) },
      ]
    : [{ label: category.name, href: categoryHref(category.slug) }];
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-sm">
        {crumbs.map((c, i) => (
          <li key={c.href} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5 opacity-60" aria-hidden />}
            <Link
              href={c.href}
              className={cn('inline-flex min-h-6 items-center rounded-sm font-medium text-white/80 hover:text-white hover:underline', focusRing)}
            >
              {c.label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function SocialProof({ course }: { course: CourseDetail }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/75">
      {course.ratingCount > 0 && (
        <a href="#danh-gia" className={cn('inline-flex min-h-6 items-center gap-1.5 rounded-sm underline-offset-4 hover:underline', focusRing)}>
          <b className="font-bold text-white">{course.ratingAvg.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</b>
          <RatingStars rating={course.ratingAvg} size="md" />
          ({course.ratingCount.toLocaleString('vi-VN')} đánh giá)
        </a>
      )}
      {course.enrollmentCount > 0 && (
        <span className="flex items-center gap-1.5">
          <Users className="size-4" aria-hidden />
          <span><b className="font-bold text-white">{course.enrollmentCount.toLocaleString('vi-VN')}</b> học viên</span>
        </span>
      )}
      {course.ratingCount === 0 && <span>Chưa có đánh giá</span>}
    </div>
  );
}

function MetaLine({ course, instructor }: { course: CourseDetail; instructor: PublicProfile | null }) {
  const lang = LANGUAGE_LABEL[course.language as keyof typeof LANGUAGE_LABEL] ?? course.language;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/75">
      <span className="flex items-center gap-2">
        <Avatar className="size-6">
          {course.instructor.image && <AvatarImage src={course.instructor.image} alt="" />}
          <AvatarFallback className="text-[10px]">{initials(course.instructor.name)}</AvatarFallback>
        </Avatar>
        <a href="#giang-vien" className={cn('rounded-sm font-semibold text-white hover:underline', focusRing)}>
          {course.instructor.name}
        </a>
        {instructor?.verified && (
          <BadgeCheck className="size-4 text-ink-success" role="img" aria-label="Giảng viên đã xác minh" />
        )}
      </span>
      {course.level && <span className="flex items-center gap-1"><Signal className="size-4" aria-hidden /> {SKILL_LEVEL_LABEL[course.level]}</span>}
      <span className="flex items-center gap-1"><Globe className="size-4" aria-hidden /> {lang}</span>
      <span className="flex items-center gap-1"><RefreshCw className="size-4" aria-hidden /> Cập nhật {fmtDate(course.updatedAt)}</span>
    </div>
  );
}

function Objectives({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-3 md:grid-cols-2">
      {items.map((o, i) => (
        <li key={i} className="flex items-start gap-2.5 text-pretty text-foreground">
          <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden />
          {o}
        </li>
      ))}
    </ul>
  );
}

function Fit({ course }: { course: CourseDetail }) {
  return (
    <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
      {course.targetAudience.length > 0 && (
        <div>
          <h3 className="mb-3 font-semibold text-foreground">Hợp nếu bạn là</h3>
          <ul className="flex flex-col gap-2.5">
            {course.targetAudience.map((t, i) => (
              <li key={i} className="flex items-start gap-2.5 text-pretty text-foreground">
                <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden /> {t}
              </li>
            ))}
          </ul>
        </div>
      )}
      {course.requirements.length > 0 && (
        <div>
          <h3 className="mb-3 font-semibold text-foreground">Cần có trước khi học</h3>
          <ul className="flex flex-col gap-2.5">
            {course.requirements.map((t, i) => (
              <li key={i} className="flex items-start gap-2.5 text-pretty text-foreground">
                <BookOpen className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden /> {t}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Instructor({ course, instructor }: { course: CourseDetail; instructor: PublicProfile | null }) {
  const { id, name, image, headline } = course.instructor;
  const teaching = instructor?.teaching;
  return (
    <div className="flex items-start gap-4 sm:gap-6">
      <Avatar className="size-16 sm:size-20">
        {image && <AvatarImage src={image} alt="" />}
        <AvatarFallback className="text-xl">{initials(name)}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Link href={`/u/${id}`} className={cn('rounded-sm text-lg font-bold text-foreground underline-offset-4 hover:underline', focusRing)}>{name}</Link>
          {instructor?.verified && (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-success"><BadgeCheck className="size-4" aria-hidden /> Đã xác minh</span>
          )}
        </div>
        {headline && <p className="text-secondary-foreground">{headline}</p>}
        {teaching && (
          <p className="text-sm text-muted-foreground">
            <b className="font-semibold text-foreground">{teaching.courses.length}</b> khoá học ·{' '}
            <b className="font-semibold text-foreground">{teaching.studentCount.toLocaleString('vi-VN')}</b> học viên
          </p>
        )}
        {instructor?.bio && <p className="mt-2 line-clamp-4 max-w-[70ch] leading-relaxed text-pretty text-foreground">{instructor.bio}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          <MessageButton userId={id} label="Nhắn giảng viên" />
          <Link href={`/u/${id}`} className={cn('inline-flex min-h-8 items-center gap-1 rounded-sm text-sm font-semibold text-primary hover:underline', focusRing)}>
            Xem hồ sơ <ChevronRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </div>
  );
}

function Related({ course }: { course: CourseDetail }) {
  const rows: [string, CourseCard[]][] = [
    ['Học viên khoá này cũng học', course.alsoEnrolled ?? []],
    ['Khoá có nội dung tương tự', course.similarContent ?? []],
  ];
  const shown = rows.filter(([, list]) => list.length);
  if (!shown.length) return null;
  return (
    <div className="border-t bg-secondary/40">
      <div className="mx-auto flex max-w-screen-xl flex-col gap-10 px-4 pt-10 pb-28 lg:pb-14">
        {shown.map(([title, list]) => (
          <section key={title} aria-label={title}>
            <h2 className={cn(h2, 'mb-4')}>{title}</h2>
            <ScrollRow label={title}>
              {list.map((c) => <CatalogCourseCard key={c.id} course={c} />)}
            </ScrollRow>
          </section>
        ))}
      </div>
    </div>
  );
}
