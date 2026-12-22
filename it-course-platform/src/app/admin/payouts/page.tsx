import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminPayoutsSkeleton } from '@/components/skeletons/admin-payouts-skeleton';
import { PayoutsView } from './_components/payouts-view';

export const metadata: Metadata = { title: 'Chi trả giảng viên | Aolumi Admin' };

export default function AdminPayoutsPage() {
  return (
    <Suspense fallback={<AdminPayoutsSkeleton />}>
      <PayoutsView />
    </Suspense>
  );
}
