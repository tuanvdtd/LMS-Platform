import type { ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

// Mọi trang trong khu giảng viên cùng một khung nên tiêu đề không xê dịch khi đổi trang ở sidebar.
// Nội dung hẹp (form) tự giới hạn bề rộng bên trong khung này.
export const PAGE = 'mx-auto flex min-w-0 max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8';
export const PAGE_TITLE = 'text-2xl font-extrabold tracking-tight text-balance text-foreground sm:text-3xl';

export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div className="flex max-w-2xl min-w-0 flex-col gap-1.5">
        <h1 className={PAGE_TITLE}>{title}</h1>
        {description && <p className="text-sm/relaxed text-pretty text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">{actions}</div>}
    </div>
  );
}

export function PageHeaderSkeleton({ action, description = true }: { action?: boolean; description?: boolean }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-56 sm:h-9" />
        {description && <Skeleton className="h-4 w-80 max-w-full" />}
      </div>
      {action && <Skeleton className="h-9 w-36" />}
    </div>
  );
}
