import Link from 'next/link';
import { ArrowRight, BookOpen, Clock, CodeXml, Signal, Star, Users } from 'lucide-react';
import { CoursePrice } from '@/components/shared/course-price';
import { CourseThumb } from '@/components/shared/course-thumb';
import { Highlighted } from '@/components/shared/highlighted';
import { cn } from '@/lib/utils';
import { formatHoursMinutes, type CourseCard } from '@/types/catalog';
import { SKILL_LEVEL_LABEL } from '@/types/instructor-course';

// Lưới card dùng chung để card cùng bề rộng (~235–320px) ở mọi trang. Dưới sm card là hàng ngang 1 cột.
// COURSE_GRID cho vùng rộng hết container; COURSE_GRID_WITH_SIDEBAR cho vùng có cột bên (lg+).
export const COURSE_GRID = 'grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4';
export const COURSE_GRID_WITH_SIDEBAR = 'grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3';

const Num = ({ children }: { children: React.ReactNode }) => (
  <span className="font-mono font-semibold text-foreground tabular-nums">{children}</span>
);

export function CourseRating({ course }: { course: CourseCard }) {
  if (course.ratingCount === 0) return <span className="text-xs/5 text-muted-foreground">Chưa có đánh giá</span>;
  return (
    <span className="flex items-center gap-1 text-sm">
      <Star className="size-3.5 fill-rating text-rating" aria-hidden />
      <Num>{course.ratingAvg.toFixed(1)}</Num>
      <span className="text-xs text-muted-foreground tabular-nums">({course.ratingCount.toLocaleString('vi-VN')})</span>
      <span className="sr-only">điểm đánh giá trên 5</span>
    </span>
  );
}

function Assessed({ course }: { course: CourseCard }) {
  const parts = [
    course.exerciseCount > 0 && <span key="c"><Num>{course.exerciseCount}</Num> bài code</span>,
    course.quizCount > 0 && <span key="q"><Num>{course.quizCount}</Num> quiz</span>,
  ].filter(Boolean);
  return <>{parts.flatMap((p, i) => (i ? [' · ', p] : [p]))}</>;
}

// Dữ kiện đo được. Thẻ lưới chỉ giữ thời lượng + bài chấm tự động để vừa một dòng; hàng danh sách có thêm số bài.
// Mục bằng 0 bị ẩn thay vì hiện "0 bài" như một dữ kiện.
export function CourseMeasured({ course, withLectures, className }: { course: CourseCard; withLectures?: boolean; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground', className)}>
      {withLectures && course.lectureCount > 0 && (
        <li className="flex items-center gap-1">
          <BookOpen className="size-3.5" aria-hidden />
          <Num>{course.lectureCount}</Num> bài
        </li>
      )}
      {course.totalDurationSec > 0 && (
        <li className="flex items-center gap-1">
          <Clock className="size-3.5" aria-hidden />
          {formatHoursMinutes(course.totalDurationSec)}
        </li>
      )}
      {course.exerciseCount + course.quizCount > 0 && (
        <li className="flex items-center gap-1">
          <CodeXml className="size-3.5" aria-hidden />
          <Assessed course={course} />
        </li>
      )}
    </ul>
  );
}

function Arrow() {
  return (
    <ArrowRight
      className="size-4 shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5 motion-reduce:transition-none"
      aria-hidden
    />
  );
}

// Thẻ khoá học từ API public catalog. Server-safe. Dưới sm là hàng ngang (ảnh nhỏ trái) để một màn thấy 4–5 khoá.
// hideInstructor: dùng ở trang của chính giảng viên, nơi tên lặp lại trên mọi thẻ.
// note: khối nằm ngay dưới ảnh (dưới sm thì xuống cuối thân thẻ), ví dụ khoá trong giỏ mà gợi ý này đi cùng.
export function CatalogCourseCard({ course, hideInstructor, note }: { course: CourseCard; hideInstructor?: boolean; note?: React.ReactNode }) {
  return (
    <Link href={`/course/${course.slug}`} className="group card-interactive flex h-full flex-col overflow-hidden">
      <div className="flex flex-1 gap-3 p-3 sm:flex-col sm:gap-0 sm:p-0">
        <CourseThumb
          src={course.thumbnailUrl}
          sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, (min-width:640px) 50vw, 112px"
          className="max-sm:w-28 max-sm:self-start max-sm:rounded-md"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:gap-2.5 sm:p-4">
          {note && <div className="max-sm:order-last">{note}</div>}
          <div className="flex flex-col gap-1">
            <h3 className="line-clamp-2 text-sm leading-snug font-bold text-pretty text-foreground sm:min-h-[2lh] sm:text-base">{course.title}</h3>
            <p className="truncate text-xs text-muted-foreground sm:text-sm">
              {[!hideInstructor && course.instructor.name, course.level && SKILL_LEVEL_LABEL[course.level]].filter(Boolean).join(' · ')}
            </p>
          </div>
          <CourseRating course={course} />
          <CourseMeasured course={course} className="max-sm:hidden" />
          <div className="mt-auto flex items-center justify-between gap-3 sm:border-t sm:pt-3">
            <CoursePrice courseId={course.id} priceAmount={course.priceAmount} className="text-base" />
            <Arrow />
          </div>
        </div>
      </div>
    </Link>
  );
}

// Hàng ngang cho trang danh sách có cột bộ lọc: ảnh lớn trái, phụ đề, dữ kiện đầy đủ, giá bên phải.
// q: từ khoá đang tìm, tô phần khớp trong tên và phụ đề.
export function CourseListRow({ course, q }: { course: CourseCard; q?: string }) {
  const text = (s: string) => (q ? <Highlighted text={s} q={q} /> : s);
  return (
    <Link href={`/course/${course.slug}`} className="group card-interactive flex gap-3 p-3 sm:gap-5 sm:p-4">
      <CourseThumb
        src={course.thumbnailUrl}
        sizes="(min-width:1024px) 224px, (min-width:640px) 192px, 112px"
        className="w-28 self-start rounded-md sm:w-48 sm:rounded-lg lg:w-56"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:gap-1.5">
        <h3 className="line-clamp-2 text-sm leading-snug font-bold text-balance text-foreground sm:text-lg">{text(course.title)}</h3>
        {course.subtitle && <p className="text-sm text-pretty text-muted-foreground max-sm:hidden sm:line-clamp-2">{text(course.subtitle)}</p>}
        <p className="truncate text-xs text-foreground/80 sm:text-sm">
          {course.instructor.name}
          {course.level && <span className="text-muted-foreground sm:hidden"> · {SKILL_LEVEL_LABEL[course.level]}</span>}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 sm:pt-1">
          <CourseRating course={course} />
          {course.level && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground max-sm:hidden">
              <Signal className="size-3.5" aria-hidden />
              {SKILL_LEVEL_LABEL[course.level]}
            </span>
          )}
          <CourseMeasured course={course} withLectures className="max-sm:hidden" />
        </div>
        <div className="mt-auto flex sm:hidden">
          <CoursePrice courseId={course.id} priceAmount={course.priceAmount} className="text-base" />
        </div>
      </div>
      <div className="hidden shrink-0 flex-col items-end justify-between gap-3 sm:flex">
        <div className="flex flex-col items-end gap-1">
          <CoursePrice courseId={course.id} priceAmount={course.priceAmount} className="text-lg" />
          {course.enrollmentCount > 0 && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
              <Users className="size-3.5" aria-hidden />
              {course.enrollmentCount.toLocaleString('vi-VN')} học viên
            </span>
          )}
        </div>
        <Arrow />
      </div>
    </Link>
  );
}
