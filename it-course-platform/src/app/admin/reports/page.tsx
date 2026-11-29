import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminReportsSkeleton } from '@/components/skeletons/admin-reports-skeleton';
import { ReportsView } from './_components/reports-view';

export const metadata: Metadata = { title: 'Báo cáo vi phạm | Aolumi Admin' };

// ReportsView đọc bộ lọc bằng useSearchParams → cần Suspense khi prerender.
export default function AdminReportsPage() {
  return (
    <Suspense fallback={<AdminReportsSkeleton />}>
      <ReportsView />
    </Suspense>
  );
}
