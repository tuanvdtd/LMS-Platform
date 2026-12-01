import { api } from '@/lib/api/client';
import type { Paged } from '@/types/revenue';
import type { AdminOrderDetail, AdminOrderRow, AdminRefundRequest, OrderStatus, RefundReason, RefundRequestStatus, RefundStatus } from '@/types/refund';

// Chỉ gọi từ client component.
export const requestRefund = (itemId: string, body: { reason: RefundReason; note?: string }) =>
  api.post(`/me/order-items/${itemId}/refund-request`, body).then((r) => r.data);

export const listAdminOrders = (p: { q?: string; status?: OrderStatus; page: number }) =>
  api.get<Paged<AdminOrderRow>>('/admin/orders', { params: p }).then((r) => r.data);
export const getAdminOrder = (id: string) => api.get<AdminOrderDetail>(`/admin/orders/${id}`).then((r) => r.data);
export const listRefundRequests = (p: { status: RefundRequestStatus; page: number }) =>
  api.get<Paged<AdminRefundRequest>>('/admin/refund-requests', { params: p }).then((r) => r.data);

type RefundResult = { id: string; status: RefundStatus; amount: number; failureReason: string | null };
export const approveRefundRequest = (id: string) => api.post<RefundResult>(`/admin/refund-requests/${id}/approve`).then((r) => r.data);
export const rejectRefundRequest = (id: string, reason: string) =>
  api.post(`/admin/refund-requests/${id}/reject`, { reason }).then((r) => r.data);
export const refundOrderItem = (itemId: string, reason: string) =>
  api.post<RefundResult>(`/admin/order-items/${itemId}/refund`, { reason }).then((r) => r.data);
export const retryRefund = (id: string) => api.post<RefundResult>(`/admin/refunds/${id}/retry`).then((r) => r.data);
