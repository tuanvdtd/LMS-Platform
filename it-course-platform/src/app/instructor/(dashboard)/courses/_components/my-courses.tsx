'use client';

import { PAGE, PageHeader } from '@/components/layout/instructor-page';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CircleX, ExternalLink, Eye, ImageIcon, MoreHorizontal, RotateCw, Search, Settings2, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useKeyed } from '@/app/instructor/(dashboard)/analytics/_components/use-keyed';
import { CourseStatusBadge } from '@/components/shared/course-status-badge';
import { CourseThumb } from '@/components/shared/course-thumb';
import { ListFooter, ListToolbar, useListParams } from '@/components/shared/list-controls';
import { EmptyState } from '@/components/shared/product-ui';
import { ListPageSkeleton, TableRowsSkeleton } from '@/components/skeletons/list-page-skeleton';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { apiMessage } from '@/lib/api/checkout';
import { deleteCourse, listMyCourses } from '@/lib/api/instructor-courses';
import { fullTime, timeAgo } from '@/lib/time-ago';
import { fmtNum } from '@/lib/analytics';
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

// Khoá từng bán rồi bị gỡ, gửi duyệt lại vẫn là nháp/chờ duyệt nhưng đã có học viên → vẫn hiện số.
function Numbers({ course }: { course: CourseListItem }) {
  if ((course.status === 'draft' || course.status === 'in_review') && course.enrollmentCount === 0) {
    return (
      <>
        <span className="text-muted-foreground">
          —<span className="sr-only"> học viên</span>
        </span>
        <span className="text-muted-foreground">
          —<span className="sr-only"> đánh giá</span>
        </span>
      </>
    );
  }
  return (
    <>
      <span className="text-sm font-semibold tabular-nums">
        {fmtNum(course.enrollmentCount)}
        <span className="sr-only"> học viên</span>
      </span>
      {course.ratingCount ? (
        <span className="inline-flex items-center gap-1 text-sm tabular-nums">
          <span className="sr-only">Đánh giá</span>
          <Star className="size-3.5 fill-rating text-rating" aria-hidden />
          <span className="font-semibold">{course.ratingAvg.toFixed(1).replace('.', ',')}</span>
          <span className="text-muted-foreground">
            ({fmtNum(course.ratingCount)}
            <span className="sr-only"> lượt</span>)
          </span>
        </span>
      ) : (
        <span className="text-sm text-muted-foreground">
          <span className="sr-only">Đánh giá: </span>Chưa có
        </span>
      )}
    </>
  );
}

type RowProps = { course: CourseListItem; onDelete: (c: CourseListItem) => void };

function RowMenu({ course, onDelete }: RowProps) {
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
        {course.status === 'draft' && !course.publishedAt && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => onDelete(course)}>
              <Trash2 />
              Xoá bản nháp
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Row({ course, onDelete }: RowProps) {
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
            {course.status === 'draft' && <span className="tabular-nums">{course.progress.done}/{course.progress.total} bước</span>}
            {course.status !== 'draft' && course.status !== 'in_review' && (
              <span className="inline-flex items-center gap-1 tabular-nums">
                {fmtNum(course.enrollmentCount)} học viên
                {course.ratingCount > 0 && (
                  <>
                    {' · '}
                    <Star className="size-3.5 fill-rating text-rating" aria-hidden />
                    <span className="sr-only">Đánh giá</span>
                    {course.ratingAvg.toFixed(1).replace('.', ',')}
                  </>
                )}
              </span>
            )}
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
        <span className="sr-only">Cập nhật </span>
        {timeAgo(course.updatedAt)}
      </time>
      <RowMenu course={course} onDelete={onDelete} />
    </li>
  );
}

export function MyCourses() {
  const { filter, q, page, search, setSearch, setFilter, setPage } = useListParams(FILTER_VALUES, 'all');
  const { data, error, loading, reload } = useKeyed(JSON.stringify([filter, q, page]), loadPage, { keepPrevious: true });
  const [target, setTarget] = useState<CourseListItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    if (!target) return;
    setDeleting(true);
    try {
      await deleteCourse(target.id);
      toast.success('Đã xoá khoá học');
      setTarget(null);
      reload();
    } catch (err) {
      toast.error(apiMessage(err, 'Không thể xoá khoá học, vui lòng thử lại'));
    } finally {
      setDeleting(false);
    }
  }

  // Khoá bị chuyển trạng thái khi đang ở trang cuối → lùi về trang còn khoá.
  const lastPage = data && data.items.length === 0 && data.total > 0 && page > 1 ? Math.ceil(data.total / data.pageSize) : null;
  useEffect(() => {
    if (lastPage) setPage(lastPage);
  }, [lastPage]); // eslint-disable-line react-hooks/exhaustive-deps

  const all = data ? Object.values(data.counts).reduce((a, b) => a + b, 0) : 0;
  const header = (
    <PageHeader
      title="Khoá học của tôi"
      description="Tạo khoá mới hoặc hoàn thiện các bản nháp trước khi gửi duyệt."
      actions={all > 0 && <CreateCourseDialog />}
    />
  );

  let body: React.ReactNode;
  if (error && !data) {
    body = (
      <AnalyticsEmpty
        icon={AlertTriangle}
        title="Không thể tải danh sách khoá học"
        action={
          <Button variant="outline" size="sm" onClick={reload}>
            <RotateCw data-icon="inline-start" /> Thử lại
          </Button>
        }
      />
    );
  } else if (!data) {
    return (
      <div className={PAGE}>
        <ListPageSkeleton label="Đang tải khoá học" thumbClass="aspect-video" />
      </div>
    );
  } else if (all === 0 && !q && !loading) {
    body = (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card p-12 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <ImageIcon />
        </div>
        <p className="font-semibold">Bạn chưa có khoá học nào</p>
        <p className="text-sm text-muted-foreground">Đặt tên khoá học để bắt đầu, nội dung có thể bổ sung sau.</p>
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
                  <Row key={c.id} course={c} onDelete={setTarget} />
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
    <div className={PAGE}>
      {header}
      {body}
      <AlertDialog open={!!target} onOpenChange={(o) => !o && !deleting && setTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá khoá học này?</AlertDialogTitle>
            <AlertDialogDescription className="[overflow-wrap:anywhere]">
              “{target?.title}” và toàn bộ bài học, quiz, bài tập bên trong sẽ bị xoá vĩnh viễn. File trong Thư viện vẫn được giữ lại.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Huỷ</AlertDialogCancel>
            <Button variant="destructive" isLoading={deleting} onClick={() => void confirmDelete()}>
              Xoá
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
