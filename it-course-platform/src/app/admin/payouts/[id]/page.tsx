import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminPayoutDetailSkeleton } from '@/components/skeletons/admin-payouts-skeleton';
import { PayoutDetail } from './_components/payout-detail';

export const metadata: Metadata = { title: 'Chi tiết khoản chi trả | Aolumi Admin' };

export default function AdminPayoutPage() {
  return (
    <Suspense fallback={<AdminPayoutDetailSkeleton />}>
      <PayoutDetail />
    </Suspense>
  );
}
