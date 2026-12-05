import { useId } from 'react';
import { CatalogCourseCard } from '@/components/shared/catalog-course-card';
import type { CourseCard } from '@/types/catalog';

// Khoá hay được học cùng. Chưa đủ dữ liệu thì BE trả rỗng → ẩn hẳn khối, không bù khoá khác.
// Không state/handler nên dùng được ở cả server lẫn client component.
export function AlsoEnrolledSection({ title, courses, gridClassName, className }: {
  title: string;
  courses: CourseCard[];
  gridClassName: string;
  className?: string;
}) {
  const id = useId();
  // Vercel deploy FE ngay khi merge, BE chỉ lên khi EC2 bật → có lúc BE cũ chưa trả trường này.
  if (!courses?.length) return null;
  return (
    <section aria-labelledby={id} className={className}>
      <h2 id={id} className="mb-4 text-lg font-semibold text-foreground">{title}</h2>
      <div className={gridClassName}>
        {courses.map((c) => <CatalogCourseCard key={c.id} course={c} />)}
      </div>
    </section>
  );
}
