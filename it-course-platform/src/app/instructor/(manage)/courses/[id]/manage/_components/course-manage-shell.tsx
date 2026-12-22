'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Check, ChevronLeft, CircleAlert, Eye, Lock, Users } from 'lucide-react';
import { CourseStatusBadge } from '@/components/shared/course-status-badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { buttonVariants } from '@/components/ui/button';
import { fmtNum } from '@/lib/analytics';
import { ChecklistSidebar } from './checklist-sidebar';
import { useCourse } from './course-provider';
import { GuardedLink } from './guarded-link';

// Toàn màn hình: thanh trên + sidebar checklist, không dùng layout /instructor.
// Thanh trên luôn tối (cả light/dark mode) để tách khỏi vùng soạn thảo.
// Trang có nội dung học viên thấy ngay sau khi lưu.
const LIVE_PAGES = ['goals', 'basics', 'curriculum'];

export function CourseManageShell({ children }: { children: React.ReactNode }) {
  const { course, dirty } = useCourse();
  const pathname = usePathname();
  const live = course.status === 'published' && LIVE_PAGES.some((p) => pathname.endsWith(`/manage/${p}`));
  return (
    <div className="group/shell flex min-h-screen flex-col bg-muted">
      <header className="sticky top-0 z-20 flex h-15 items-center gap-3.5 bg-ink pr-4 pl-3 text-ink-foreground">
        <GuardedLink
          href="/instructor/courses"
          aria-label="Về danh sách khoá học"
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-sm font-semibold text-ink-foreground hover:bg-ink-hover hover:text-white"
        >
          <ChevronLeft className="size-4" />
          <span className="hidden sm:inline">Khoá học</span>
        </GuardedLink>
        <div className="h-6 w-px bg-ink-border" aria-hidden />
        <span className="min-w-0 truncate text-[15px] font-semibold">{course.title}</span>
        <CourseStatusBadge status={course.status} />
        <div className="flex-1" />
        {dirty ? (
          <span className="flex shrink-0 items-center gap-2 text-sm text-brand-accent">
            <span className="size-2 rounded-full bg-brand-accent" aria-hidden />
            <span className="max-sm:sr-only">Có thay đổi chưa lưu</span>
          </span>
        ) : (
          <span className="flex shrink-0 items-center gap-1.5 text-sm text-ink-muted">
            <Check className="size-3.5" aria-hidden />
            <span className="max-sm:sr-only">Đã lưu mọi thay đổi</span>
          </span>
        )}
        {/* Mở tab mới: trang quản lý (và thay đổi chưa lưu) vẫn còn nguyên. */}
        <Link
          href={`/learn/${course.slug}`}
          target="_blank"
          rel="noopener"
          title="Xem khoá học như học viên"
          aria-label="Xem trước"
          className={buttonVariants({
            variant: 'outline',
            size: 'sm',
            // Dưới sm chỉ còn icon để tên khoá có chỗ hiện
            className: 'shrink-0 border-ink-border bg-transparent text-ink-foreground hover:bg-ink-hover hover:text-white max-sm:size-8 max-sm:px-0',
          })}
        >
          <Eye data-icon="inline-start" />
          <span className="max-sm:sr-only">Xem trước</span>
        </Link>
      </header>
      <div className="grid flex-1 not-has-data-workbench:md:grid-cols-[300px_minmax(0,1fr)]">
        <ChecklistSidebar />
        <main className="min-w-0 not-has-data-workbench:px-4 not-has-data-workbench:pt-8 not-has-data-workbench:pb-16 not-has-data-workbench:md:px-8">
          <div className="mx-auto flex flex-col not-has-data-workbench:max-w-[900px] not-has-data-workbench:gap-6 has-data-workbench:*:data-[slot=alert]:rounded-none has-data-workbench:*:data-[slot=alert]:border-x-0">
            {course.status === 'in_review' && (
              <Alert className="border-warning-border bg-warning-soft text-warning">
                <Lock />
                <AlertDescription className="text-inherit">
                  Khoá đang chờ duyệt nên tạm khoá chỉnh sửa. Bạn sẽ nhận thông báo và email khi có kết quả.
                </AlertDescription>
              </Alert>
            )}
            {live && (
              <Alert>
                <Users />
                <AlertDescription className="text-foreground">
                  {course.enrollmentCount > 0
                    ? `Khoá học đang bán. Mọi thay đổi sẽ được áp dụng ngay cho ${fmtNum(course.enrollmentCount)} học viên đã ghi danh.`
                    : 'Khoá học đang bán. Mọi thay đổi sẽ được hiển thị ngay trên trang khoá học.'}
                </AlertDescription>
              </Alert>
            )}
            {course.removedAt && course.status !== 'published' && (
              <Alert variant="destructive">
                <CircleAlert />
                <AlertTitle>Khoá học đã bị gỡ khỏi Aolumi</AlertTitle>
                <AlertDescription className="text-inherit">
                  <p className="whitespace-pre-line">{course.removedReason}</p>
                  <p>
                    {course.status === 'in_review'
                      ? 'Khoá đang chờ duyệt lại.'
                      : 'Vui lòng chỉnh sửa nội dung theo lý do trên và gửi duyệt lại. Học viên đã ghi danh vẫn tiếp tục học.'}
                  </p>
                </AlertDescription>
              </Alert>
            )}
            {course.status === 'draft' && course.lastReview?.status === 'rejected' && (
              <Alert variant="destructive">
                <CircleAlert />
                <AlertDescription className="text-inherit">
                  Khoá học chưa được duyệt: {course.lastReview.reason}. Sửa xong bạn có thể gửi duyệt lại.
                </AlertDescription>
              </Alert>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
