'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, CircleX, ExternalLink, Eye, ImageIcon, MoreHorizontal, RotateCw, Search, Settings2, Star } from 'lucide-react';
import { useKeyed } from '@/app/instructor/(dashboard)/analytics/_components/use-keyed';
import { CourseStatusBadge } from '@/components/shared/course-status-badge';
import { CourseThumb } from '@/components/shared/course-thumb';
import { ListFooter, ListToolbar, useListParams } from '@/components/shared/list-controls';
import { EmptyState } from '@/components/shared/product-ui';
import { ListPageSkeleton, TableRowsSkeleton } from '@/components/skeletons/list-page-skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { listMyCourses } from '@/lib/api/instructor-courses';
import { fullTime, timeAgo } from '@/lib/time-ago';
import { cn } from '@/lib/utils';
import { COURSE_STATUS_LABEL, type CourseListItem, type CourseStatus } from '@/types/instructor-course';
import { AnalyticsEmpty } from '../../analytics/_components/analytics-shell';
import { CreateCourseDialog } from './create-course-dialog';

type Filter = CourseStatus | 'all';
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  ...(Object.keys(COURSE_STATUS_LABEL) as CourseStatus[]).map((s) => ({ value: s, label: COURSE_STATUS_LABEL[s] })),
];
const FILTER_VALUES = FILTERS.map((f) => f.value);

const loadPage = (key: string) => {
  const [status, q, page] = JSON.parse(key) as [Filter, string, number];
  return listMyCourses({ status: status === 'all' ? undefined : status, q: q || undefined, page });
};

const manageHref = (c: CourseListItem) => `/instructor/courses/${c.id}/manage/goals`;
// Bị từ chối thì khoá quay về nháp → tách riêng để giảng viên thấy ngay khoá cần sửa.
const rejectionOf = (c: CourseListItem) => (c.status === 'draft' && c.lastReview?.status === 'rejected' ? c.lastReview : null);

const GRID = 'md:grid md:grid-cols-[minmax(0,1fr)_9.5rem_5.5rem_7.5rem_7rem_2.25rem] md:items-center md:gap-4';

function Status({ course }: { course: CourseListItem }) {
  if (rejectionOf(course)) {
    return (
      <Badge variant="danger">
        <CircleX data-icon="inline-start" />
        Bị từ chối
      </Badge>
    );
  }
  return <CourseStatusBadge status={course.status} />;
}

// Nháp: mức hoàn thiện chiếm chỗ hai cột học viên + đánh giá. Chờ duyệt: chưa có số.
function Numbers({ course }: { course: CourseListItem }) {
  if (course.status === 'draft') {
    const { done, total } = course.progress;
    return (
      <div className="flex items-center gap-2.5 md:col-span-2">
        <Progress value={(done / total) * 100} className="w-24" aria-label="Mức hoàn thiện" />
        <span className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
          {done}/{total} bước
        </span>
      </div>
    );
  }
  if (course.status === 'in_review') {
    return (
      <>
        <span className="text-muted-foreground">—</span>
        <span className="text-muted-foreground">—</span>
      </>
    );
  }
  return (
    <>
      <span className="text-sm font-semibold tabular-nums">{course.enrollmentCount.toLocaleString('vi-VN')}</span>
      {course.ratingCount ? (
        <span className="inline-flex items-center gap-1 text-sm tabular-nums">
          <Star className="size-3.5 fill-rating text-rating" aria-hidden />
          <span className="font-semibold">{course.ratingAvg.toFixed(1).replace('.', ',')}</span>
          <span className="text-muted-foreground">({course.ratingCount.toLocaleString('vi-VN')})</span>
        </span>
      ) : (
        <span className="text-sm text-muted-foreground">Chưa có</span>
      )}
    </>
  );
}

function RowMenu({ course }: { course: CourseListItem }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" className="relative z-10" aria-label={`Thao tác với khoá "${course.title}"`} />}
      >
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem render={<Link href={manageHref(course)} />}>
          <Settings2 />
          Quản lý khoá học
        </DropdownMenuItem>
        <DropdownMenuItem render={<a href={`/learn/${course.slug}`} target="_blank" rel="noopener" />}>
          <Eye />
          Xem như học viên
        </DropdownMenuItem>
        {course.status === 'published' && (
          <DropdownMenuItem render={<a href={`/course/${course.slug}`} target="_blank" rel="noopener" />}>
            <ExternalLink />
            Xem trang bán khoá
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Row({ course }: { course: CourseListItem }) {
  const rejected = rejectionOf(course);
  return (
    <li className={cn('relative flex items-start gap-3 border-b px-3 py-3 transition-colors hover:bg-muted/60', GRID)}>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <CourseThumb src={course.thumbnailUrl} size="xs" sizes="64px" className="self-center" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <Link
            href={manageHref(course)}
            className="line-clamp-2 rounded-sm leading-snug font-semibold [overflow-wrap:anywhere] outline-none after:absolute after:inset-0 after:content-[''] hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {course.title}
          </Link>
          {rejected?.reason && <p className="truncate text-sm text-danger">Lý do: {rejected.reason}</p>}
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground md:hidden">
            <Status course={course} />
            <time dateTime={course.updatedAt}>{timeAgo(course.updatedAt)}</time>
          </div>
        </div>
      </div>
      <div className="hidden md:block">
        <Status course={course} />
      </div>
      <div className="hidden md:contents">
        <Numbers course={course} />
      </div>
      <time dateTime={course.updatedAt} title={fullTime(course.updatedAt)} className="hidden text-sm text-muted-foreground tabular-nums md:block">
        {timeAgo(course.updatedAt)}
      </time>
      <RowMenu course={course} />
    </li>
  );
}

export function MyCourses() {
  const { filter, q, page, search, setSearch, setFilter, setPage } = useListParams(FILTER_VALUES, 'all');
  const { data, error, loading, reload } = useKeyed(JSON.stringify([filter, q, page]), loadPage, { keepPrevious: true });

  // Khoá bị chuyển trạng thái khi đang ở trang cuối → lùi về trang còn khoá.
  const lastPage = data && data.items.length === 0 && data.total > 0 && page > 1 ? Math.ceil(data.total / data.pageSize) : null;
  useEffect(() => {
    if (lastPage) setPage(lastPage);
  }, [lastPage]); // eslint-disable-line react-hooks/exhaustive-deps

  const all = data ? Object.values(data.counts).reduce((a, b) => a + b, 0) : 0;
  const header = (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Khoá học của tôi</h1>
        <p className="text-sm text-muted-foreground sm:text-base">Tạo khoá mới hoặc hoàn thiện các bản nháp trước khi gửi duyệt.</p>
      </div>
      {all > 0 && <CreateCourseDialog />}
    </div>
  );

  let body: React.ReactNode;
  if (error && !data) {
    body = (
      <AnalyticsEmpty
        icon={AlertTriangle}
        title="Không tải được danh sách khoá học"
        action={
          <Button variant="outline" size="sm" onClick={reload}>
            <RotateCw data-icon="inline-start" /> Thử lại
          </Button>
        }
      />
    );
  } else if (!data) {
    return (
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <ListPageSkeleton label="Đang tải khoá học" thumbClass="aspect-video" />
        </div>
      </div>
    );
  } else if (all === 0 && !q && !loading) {
    body = (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card p-12 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <ImageIcon />
        </div>
        <p className="font-semibold">Bạn chưa có khoá học nào</p>
        <p className="text-sm text-muted-foreground">Bắt đầu bằng một cái tên, phần còn lại soạn dần sau.</p>
        <CreateCourseDialog />
      </div>
    );
  } else {
    const filters = FILTERS.filter((f) => f.value !== 'unpublished' || data.counts.unpublished > 0 || filter === 'unpublished').map((f) => ({
      ...f,
      count: f.value === 'all' ? all : data.counts[f.value],
    }));
    body = (
      <div className="flex flex-col gap-4">
        <ListToolbar label="Lọc theo trạng thái" filters={filters} value={filter} onFilter={setFilter} search={search} onSearch={setSearch} searchLabel="Tìm theo tên khoá" />
        <div aria-busy={loading} className={cn('transition-opacity', loading && 'opacity-60')}>
          {data.items.length === 0 && loading ? (
            <TableRowsSkeleton thumbClass="aspect-video" />
          ) : data.items.length === 0 ? (
            <EmptyState
              icon={Search}
              title={q ? `Không có khoá nào khớp "${q}"` : 'Không có khoá nào ở mục này'}
              action={
                q ? (
                  <Button variant="outline" onClick={() => setSearch('')}>
                    Xoá từ khoá
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div>
              <div aria-hidden className={cn('hidden border-b px-3 pb-2 text-xs font-medium text-muted-foreground', GRID)}>
                <span>Khoá học</span>
                <span>Trạng thái</span>
                <span>Học viên</span>
                <span>Đánh giá</span>
                <span>Cập nhật</span>
                <span />
              </div>
              <ul>
                {data.items.map((c) => (
                  <Row key={c.id} course={c} />
                ))}
              </ul>
            </div>
          )}
        </div>
        <ListFooter page={data.page} pageSize={data.pageSize} total={data.total} unit="khoá" onPage={setPage} />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-5xl flex-col gap-7 px-4 py-8 sm:px-6 sm:py-10">
        {header}
        {body}
      </div>
    </div>
  );
}
