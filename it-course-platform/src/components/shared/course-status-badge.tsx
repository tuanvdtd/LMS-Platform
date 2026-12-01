import { CircleCheck, EyeOff, Hourglass, PencilLine } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { COURSE_STATUS_LABEL, type CourseStatus } from '@/types/instructor-course';

const TONE = {
  draft: { variant: 'secondary', icon: PencilLine },
  in_review: { variant: 'warning', icon: Hourglass },
  published: { variant: 'success', icon: CircleCheck },
  unpublished: { variant: 'outline', icon: EyeOff },
} as const satisfies Record<CourseStatus, { variant: string; icon: unknown }>;

export function CourseStatusBadge({ status, className }: { status: CourseStatus; className?: string }) {
  const { variant, icon: Icon } = TONE[status];
  return (
    <Badge variant={variant} className={cn(status === 'unpublished' && 'text-muted-foreground', className)}>
      <Icon data-icon="inline-start" />
      {COURSE_STATUS_LABEL[status]}
    </Badge>
  );
}
