import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { AdminReportDetailSkeleton } from '@/components/skeletons/admin-reports-skeleton';
import { ReportDetail } from './_components/report-detail';

export const metadata: Metadata = { title: 'Chi tiết báo cáo | Aolumi Admin' };

export default async function AdminReportDetailPage({ params }: { params: Promise<{ type: string; id: string }> }) {
  const { type, id } = await params;
  if (type !== 'course' && type !== 'post') notFound();
  return (
    <Suspense fallback={<AdminReportDetailSkeleton />}>
      <ReportDetail type={type} id={id} />
    </Suspense>
  );
}
