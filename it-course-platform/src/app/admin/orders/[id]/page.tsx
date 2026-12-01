import type { Metadata } from 'next';
import { OrderDetail } from './_components/order-detail';

export const metadata: Metadata = { title: 'Chi tiết đơn hàng | Aolumi Admin' };

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderDetail id={id} />;
}
