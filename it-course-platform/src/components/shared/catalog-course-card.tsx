import Link from 'next/link';
import { ArrowRight, BookOpen, Clock, CodeXml, Signal, Star, Users } from 'lucide-react';
import { CourseAction } from '@/components/shared/course-action';
import { CoursePrice } from '@/components/shared/course-price';
import { CourseQuickLook } from '@/components/shared/course-quick-look';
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

// Dữ kiện đo được của khoá. Mục bằng 0 bị ẩn thay vì hiện "0 bài" như một dữ kiện.
function CourseMeasured({ course, className }: { course: CourseCard; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground', className)}>
      {course.lectureCount > 0 && (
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

type CardProps = {
  course: CourseCard;
  hideInstructor?: boolean;
  note?: React.ReactNode;
  wide?: boolean;
  onAdded?: () => void;
};

// Thẻ khoá học từ API public catalog. Cả thẻ dẫn tới trang khoá qua ::after của link tên; nút mua nằm nổi trên lớp đó.
// Dưới sm: ảnh nhỏ cạnh tên, phần còn lại rộng hết thẻ. wide: ảnh bên trái ở mọi khổ, cho mục chỉ có một, hai khoá.
// hideInstructor: dùng ở trang của chính giảng viên, nơi tên lặp lại trên mọi thẻ.
// note: dòng ngay trên tên, ví dụ khoá trong giỏ mà gợi ý này đi cùng.
// onAdded: thay cho hộp thoại "Đã thêm vào giỏ hàng".
export function CatalogCourseCard({ course: c, hideInstructor, note, wide, onAdded }: CardProps) {
  return (
    <div
      className={cn(
        'group card-interactive @container grid h-full grid-cols-[7rem_minmax(0,1fr)] grid-rows-[auto_1fr] gap-x-3 overflow-hidden p-3',
        'has-[h3_a:focus-visible]:ring-3 has-[h3_a:focus-visible]:ring-ring/50',
        wide ? 'sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-x-5 sm:p-4' : 'sm:flex sm:flex-col sm:p-0',
      )}
    >
      <CourseThumb
        src={c.thumbnailUrl}
        sizes={wide ? '(min-width:640px) 224px, 112px' : '(min-width:1024px) 25vw, (min-width:768px) 33vw, (min-width:640px) 50vw, 112px'}
        className={cn('self-start max-sm:rounded-md', wide && 'sm:row-span-2 sm:rounded-lg')}
      />
      <div className={cn('flex min-w-0 flex-col gap-1', !wide && 'sm:px-4 sm:pt-4')}>
        {note}
        <h3 className="line-clamp-3 text-sm leading-snug font-bold text-pretty text-foreground sm:line-clamp-2 sm:text-base lg:max-xl:line-clamp-3">
          <Link href={`/course/${c.slug}`} className="outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']">{c.title}</Link>
        </h3>
      </div>
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col gap-3 pt-2 max-sm:col-span-2 sm:pt-1.5',
          wide ? '@min-[48rem]:flex-row @min-[48rem]:justify-between @min-[48rem]:gap-8' : 'sm:px-4 sm:pb-4',
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          {c.subtitle && <p className="line-clamp-2 text-sm text-pretty text-muted-foreground">{c.subtitle}</p>}
          <div className="mt-auto flex flex-col gap-1 pt-1 text-xs text-muted-foreground">
            {!hideInstructor && <p className="truncate text-foreground/80">{c.instructor.name}</p>}
            <CourseGlance course={c} />
          </div>
        </div>
        <div
          className={cn(
            'flex items-center justify-between gap-x-4 gap-y-2 @max-[15rem]:flex-col @max-[15rem]:items-stretch',
            wide && '@min-[48rem]:flex-col @min-[48rem]:items-end @min-[48rem]:justify-end @min-[48rem]:gap-3',
          )}
        >
          <CoursePrice courseId={c.id} priceAmount={c.priceAmount} className="text-lg font-extrabold" />
          <CourseAction course={c} onAdded={onAdded} className="px-3" />
        </div>
      </div>
    </div>
  );
}

// Một hàng đọc liền từ trái: trình độ · sao · số học viên. Thẻ hẹp đã có sao thì bỏ số học viên để không xuống dòng.
// Khoá chưa ai chấm sao thì bỏ mục sao, số học viên vẫn là bằng chứng để tin.
function CourseGlance({ course: c }: { course: CourseCard }) {
  const item = "not-first:before:mx-1.5 not-first:before:content-['·']";
  return (
    <p className="truncate tabular-nums">
      {c.level && <span className={cn(item, 'font-medium text-foreground')}>{SKILL_LEVEL_LABEL[c.level]}</span>}
      {c.ratingCount > 0 && (
        <span className={item}>
          <Star className="mr-1 inline size-3.5 -translate-y-px fill-rating text-rating" aria-hidden />
          <Num>{c.ratingAvg.toFixed(1)}</Num> ({c.ratingCount.toLocaleString('vi-VN')})
          <span className="sr-only"> điểm đánh giá trên 5</span>
        </span>
      )}
      {c.enrollmentCount > 0 && (
        <span className={cn(item, c.ratingCount > 0 && '@max-[15rem]:hidden')}>{c.enrollmentCount.toLocaleString('vi-VN')} học viên</span>
      )}
      {c.ratingCount + c.enrollmentCount === 0 && <span className={item}>Khoá mới</span>}
    </p>
  );
}

// Hàng ngang cho trang danh sách có cột bộ lọc: ảnh lớn trái, phụ đề, dữ kiện đầy đủ, giá bên phải.
// q: từ khoá đang tìm, tô phần khớp trong tên và phụ đề.
export function CourseListRow({ course, q }: { course: CourseCard; q?: string }) {
  const text = (s: string) => (q ? <Highlighted text={s} q={q} /> : s);
  return (
    <CourseQuickLook course={course} className="group card-interactive flex gap-3 p-3 sm:gap-5 sm:p-4">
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
          <CourseMeasured course={course} className="max-sm:hidden" />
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
    </CourseQuickLook>
  );
}
