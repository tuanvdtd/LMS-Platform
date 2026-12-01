import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminOrdersSkeleton } from '@/components/skeletons/admin-orders-skeleton';
import { OrdersView } from './_components/orders-view';

export const metadata: Metadata = { title: 'Đơn hàng & hoàn tiền | Aolumi Admin' };

// OrdersView đọc bộ lọc bằng useSearchParams → cần Suspense khi prerender.
export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<AdminOrdersSkeleton />}>
      <OrdersView />
    </Suspense>
  );
}
