'use client';

import { PAGE } from '@/components/layout/instructor-page';
import { useEffect } from 'react';
import { useRouter, useSelectedLayoutSegment } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { CourseManageSkeleton } from '@/components/skeletons/course-manage-skeleton';
import { Skeleton } from '@/components/ui/skeleton';
import { authClient } from '@/lib/auth-client';
import { isInstructor } from '@/lib/instructor-role';

// Chặn quyền cho mọi trang /instructor. Chạy ở client: session
// nằm ở back-end, proxy.ts chỉ kiểm có cookie. Không đọc usePathname/useParams → không cần Suspense;
// URL hiện tại lấy từ window trong effect. Chưa là giảng viên → về landing /teach, cửa duy nhất bật vai trò.
export default function InstructorLayout({ children }: { children: React.ReactNode }) {
  const { data, isPending, error, refetch } = authClient.useSession();
  const router = useRouter();
  const group = useSelectedLayoutSegment();
  const signedOut = !isPending && !data && (!error || error.status === 401);
  const notInstructor = !!data && !isInstructor(data.user);

  useEffect(() => {
    if (signedOut) router.replace(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    else if (notInstructor) router.replace('/teach');
  }, [signedOut, notInstructor, router]);

  if (error && !data && !signedOut) {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-sm text-muted-foreground">Không kiểm tra được phiên đăng nhập.</p>
        <Button onClick={() => refetch()}>Thử lại</Button>
      </main>
    );
  }
  if (!data || notInstructor) {
    if (group === '(manage)') return <CourseManageSkeleton />;
    // Giữ chỗ khung của InstructorShell để khung không nhảy khi qua cửa kiểm quyền.
    return (
      <div role="status" aria-busy="true" aria-label="Đang tải">
        <div className="flex h-14 bg-ink">
          <div className="hidden w-60 shrink-0 border-r border-ink-border lg:block" />
        </div>
        <div className="flex min-h-[calc(100dvh-3.5rem)]">
          <div className="hidden w-60 shrink-0 border-r bg-secondary lg:block" />
          <div className={PAGE}>
            <Skeleton className="h-8 w-56 sm:h-9" />
            <Skeleton className="h-40 w-full" />
          </div>
        </div>
      </div>
    );
  }
  return children;
}
