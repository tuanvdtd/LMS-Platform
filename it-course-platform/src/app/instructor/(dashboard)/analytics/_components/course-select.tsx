'use client';

import { PAGE, PageHeader } from '@/components/layout/instructor-page';
import { BookOpen, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { listAnalyticsCourses } from '@/lib/api/analytics';
import type { AnalyticsCourse } from '@/types/analytics';
import { AnalyticsEmpty, RetryEmpty } from './analytics-shell';

// Khung chung 3 trang phân tích theo khoá: tiêu đề + ô chọn khoá + trạng thái lỗi / chưa có khoá / khoá chưa có học viên.
// Khoá đang xem nằm trên URL (?course=) để quay lại / chia sẻ đúng khoá; thiếu thì lấy khoá vừa xem ở trang phân tích khác
// (link sidebar không mang ?course=), rồi tới khoá nhiều học viên nhất.
const LAST_COURSE = 'instructor-analytics-course';

export function CourseScopedPage({
  title,
  description,
  skeleton,
  children,
}: {
  title: string;
  description: string;
  skeleton: ReactNode;
  children: (course: AnalyticsCourse) => ReactNode;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [courses, setCourses] = useState<AnalyticsCourse[] | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(() => {
    listAnalyticsCourses().then(setCourses, () => setError(true));
  }, []);
  useEffect(() => load(), [load]);
  const fromUrl = params.get('course');
  useEffect(() => {
    if (fromUrl) localStorage.setItem(LAST_COURSE, fromUrl);
  }, [fromUrl]);

  if (error) {
    return (
      <div className={PAGE}>
        <RetryEmpty
          title="Không tải được danh sách khoá học"
          onRetry={() => {
            setError(false);
            load();
          }}
        />
      </div>
    );
  }
  if (!courses) return skeleton;
  const course =
    courses.find((c) => c.id === fromUrl) ?? courses.find((c) => c.id === localStorage.getItem(LAST_COURSE)) ?? courses[0] ?? null;
  const select = (id: string) => {
    const next = new URLSearchParams(params);
    next.set('course', id);
    next.delete('page');
    router.replace(`${pathname}?${next}`, { scroll: false });
  };
  const items = Object.fromEntries(courses.map((c) => [c.id, c.title]));
  return (
    <div className={PAGE}>
      <PageHeader
        title={title}
        description={description}
        actions={
          course && (
          <Select items={items} value={course.id} onValueChange={(v) => v && select(v)}>
            <SelectTrigger className="h-11 w-full bg-card sm:w-80" aria-label="Chọn khoá học">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {courses.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    <span className="flex flex-col">
                      {c.title}
                      {c.enrolled === 0 && <span className="text-xs text-muted-foreground">Chưa có học viên</span>}
                    </span>
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          )
        }
      />
      {!course ? (
        <AnalyticsEmpty
          icon={BookOpen}
          title="Chưa có khoá học nào được xuất bản"
          action={
            <Link href="/instructor/courses" className={buttonVariants({ variant: 'outline' })}>
              Tới khoá học của tôi
            </Link>
          }
        >Số liệu xuất hiện khi khoá được duyệt và có học viên ghi danh.</AnalyticsEmpty>
      ) : course.enrolled === 0 ? (
        <AnalyticsEmpty icon={Users} title="Khoá này chưa có học viên">Số liệu xuất hiện khi có học viên ghi danh và làm bài.</AnalyticsEmpty>
      ) : (
        children(course)
      )}
    </div>
  );
}
