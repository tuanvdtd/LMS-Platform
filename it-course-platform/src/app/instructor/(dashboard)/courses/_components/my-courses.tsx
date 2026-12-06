'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CircleX, ImageIcon, RotateCw, Star, Users } from 'lucide-react';
import { fmtDate, fmtDateTime } from '@/lib/date';
import { CourseStatusBadge } from '@/components/shared/course-status-badge';
import { CourseThumb } from '@/components/shared/course-thumb';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { listMyCourses } from '@/lib/api/instructor-courses';
import type { CourseListItem } from '@/types/instructor-course';
import { AnalyticsEmpty } from '../../analytics/_components/analytics-shell';
import { CreateCourseDialog } from './create-course-dialog';

export function MyCourses() {
  const [courses, setCourses] = useState<CourseListItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    listMyCourses().then(setCourses, () => setFailed(true));
  }, [attempt]);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-5xl flex-col gap-7 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Khoá học của tôi</h1>
            <p className="text-sm text-muted-foreground sm:text-base">
              Tạo khoá mới hoặc hoàn thiện các bản nháp trước khi gửi duyệt.
            </p>
          </div>
          {courses && courses.length > 0 && <CreateCourseDialog />}
        </div>

        {failed ? (
          <AnalyticsEmpty
            icon={AlertTriangle}
            title="Không tải được danh sách khoá học"
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFailed(false);
                  setAttempt((n) => n + 1);
                }}
              >
                <RotateCw data-icon="inline-start" /> Thử lại
              </Button>
            }
          />
        ) : !courses ? (
          <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:grid-cols-1" role="status" aria-busy="true" aria-label="Đang tải">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-56 w-full rounded-xl sm:h-28" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card p-12 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ImageIcon />
            </div>
            <p className="font-semibold">Bạn chưa có khoá học nào</p>
            <p className="text-sm text-muted-foreground">Bắt đầu bằng một cái tên, phần còn lại soạn dần sau.</p>
            <CreateCourseDialog />
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:grid-cols-1">
            {courses.map((c) => {
              // Bị từ chối thì khoá quay về nháp → tách riêng để giảng viên thấy ngay khoá cần sửa.
              const rejected = c.status === 'draft' && c.lastReview?.status === 'rejected' ? c.lastReview : null;
              return (
              <li
                key={c.id}
                className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-2.5 sm:flex-row sm:items-center sm:gap-5 sm:p-3.5"
              >
                <CourseThumb src={c.thumbnailUrl} sizes="(min-width:640px) 140px, 100vw" className="rounded-lg sm:w-35" />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
                    <p className="line-clamp-2 text-sm font-semibold sm:truncate sm:text-base">{c.title}</p>
                    {rejected ? (
                      <Badge variant="danger">
                        <CircleX data-icon="inline-start" />
                        Bị từ chối · cần sửa
                      </Badge>
                    ) : (
                      <CourseStatusBadge status={c.status} />
                    )}
                  </div>
                  {rejected?.reason ? (
                    <p className="line-clamp-2 rounded-md bg-danger-soft px-2.5 py-1.5 text-xs text-foreground">
                      <span className="font-semibold text-danger">
                        Lý do{rejected.reviewedAt && ` (${fmtDate(rejected.reviewedAt)})`}:
                      </span>{' '}
                      {rejected.reason}
                    </p>
                  ) : (
                    <p className="hidden text-xs text-muted-foreground sm:block">
                      Sửa lần cuối {fmtDateTime(c.updatedAt)}
                    </p>
                  )}
                  {c.status === 'published' || c.status === 'unpublished' ? (
                    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <li className="flex items-center gap-1">
                        <Users className="size-3.5" aria-hidden />
                        <span className="font-mono font-semibold text-foreground tabular-nums">{c.enrollmentCount.toLocaleString('vi-VN')}</span> học viên
                      </li>
                      <li className="flex items-center gap-1">
                        <Star className="size-3.5 fill-rating text-rating" aria-hidden />
                        {c.ratingCount ? (
                          <>
                            <span className="font-mono font-semibold text-foreground tabular-nums">{c.ratingAvg.toFixed(1).replace('.', ',')}</span>
                            <span className="tabular-nums">({c.ratingCount.toLocaleString('vi-VN')} đánh giá)</span>
                          </>
                        ) : (
                          'Chưa có đánh giá'
                        )}
                      </li>
                    </ul>
                  ) : (
                    <div className="flex max-w-sm flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2.5">
                      <Progress value={(c.progress.done / c.progress.total) * 100} className="sm:flex-1" aria-label="Mức hoàn thiện" />
                      <span className="text-[11px] whitespace-nowrap sm:text-xs">
                        Hoàn thiện {c.progress.done}/{c.progress.total} bước
                      </span>
                    </div>
                  )}
                </div>
                <Link
                  href={`/instructor/courses/${c.id}/manage/goals`}
                  className={cn(buttonVariants({ variant: 'outline' }), 'mt-auto w-full sm:mt-0 sm:w-auto')}
                >
                  {rejected ? 'Sửa & gửi lại' : c.status === 'draft' ? 'Tiếp tục hoàn thiện' : 'Quản lý'}
                </Link>
              </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
