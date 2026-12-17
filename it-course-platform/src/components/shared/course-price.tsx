'use client';

import { useEffect } from 'react';
import { CircleCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { authClient } from '@/lib/auth-client';
import { useEnrollmentStore } from '@/lib/enrollment-store';
import { isStaff } from '@/lib/instructor-role';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/types/instructor-course';

// Giá trên thẻ khoá; người xem đã ghi danh thì thay bằng nhãn.
export function CoursePrice({ courseId, priceAmount, className }: { courseId: string; priceAmount: number; className?: string }) {
  const { data: session } = authClient.useSession();
  const learner = !!session && !isStaff(session.user); // BE chặn tài khoản nghiệp vụ ở /me/enrollments
  const enrolled = useEnrollmentStore((s) => s.enrollments?.some((e) => e.course.id === courseId) ?? false);

  useEffect(() => {
    if (learner && !useEnrollmentStore.getState().enrollments) useEnrollmentStore.getState().load().catch(() => {});
  }, [learner]);

  if (enrolled) {
    return (
      <Badge variant="success">
        <CircleCheck data-icon="inline-start" />
        Đã ghi danh
      </Badge>
    );
  }
  return <span className={cn('font-bold whitespace-nowrap text-foreground tabular-nums', className)}>{formatPrice(priceAmount)}</span>;
}
