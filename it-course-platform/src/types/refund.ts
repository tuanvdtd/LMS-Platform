export type RefundReason = 'charged_not_enrolled' | 'duplicate_charge' | 'not_as_described';
export const REFUND_REASONS: { value: RefundReason; label: string }[] = [
  { value: 'charged_not_enrolled', label: 'Đã thanh toán nhưng không thể vào học' },
  { value: 'duplicate_charge', label: 'Bị trừ tiền trùng' },
  { value: 'not_as_described', label: 'Khoá học sai lệch nghiêm trọng so với mô tả' },
];
export const refundReasonLabel = (r: RefundReason) => REFUND_REASONS.find((x) => x.value === r)?.label ?? r;
export const REFUND_NOTE_MAX = 1000;

export type OrderStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';
export type RefundRequestStatus = 'pending' | 'approved' | 'rejected';
export type RefundStatus = 'pending' | 'succeeded' | 'failed';

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Chờ thanh toán',
  paid: 'Đã thanh toán',
  failed: 'Không thành công',
  refunded: 'Đã hoàn tiền',
  partially_refunded: 'Hoàn một phần',
};

export type Settlement = 'unsettled' | 'in_payout' | 'paid_out';
export type Learning = { progressPct: number | null; certificate: { serialNo: string; revokedAt: string | null } | null };

export interface AdminOrderRow {
  id: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  paidAt: string | null;
  user: { id: string; name: string; email: string };
  courses: string[];
  pendingRequests: number;
}

export interface AdminRefundRequest extends Learning {
  id: string;
  status: RefundRequestStatus;
  reason: RefundReason;
  note: string | null;
  rejectReason: string | null;
  createdAt: string;
  reviewedAt: string | null;
  user: { id: string; name: string; email: string };
  item: { id: string; unitPriceAmount: number; orderId: string; paidAt: string | null; course: { id: string; title: string } };
}

export interface AdminOrderItem extends Learning {
  id: string;
  listPriceAmount: number;
  unitPriceAmount: number;
  instructorEarnAmount: number;
  refundedAt: string | null;
  coupon: { code: string } | null;
  course: { id: string; title: string; slug: string };
  instructor: { id: string; name: string };
  clawback: { id: string; period: string } | null;
  refundRequest: {
    id: string;
    status: RefundRequestStatus;
    reason: RefundReason;
    note: string | null;
    rejectReason: string | null;
    createdAt: string;
    reviewedAt: string | null;
  } | null;
  settlement: Settlement;
  payoutPeriod: string | null;
  canRefund: boolean;
  retryRefundId: string | null;
}

export interface AdminOrderDetail {
  id: string;
  status: OrderStatus;
  subtotalAmount: number;
  discountAmount: number;
  totalAmount: number;
  provider: 'stripe' | 'vnpay';
  createdAt: string;
  paidAt: string | null;
  user: { id: string; name: string; email: string; image: string | null; priorRefunds: number };
  items: AdminOrderItem[];
  refunds: {
    id: string;
    orderItemId: string | null;
    amount: number;
    status: RefundStatus;
    reason: string | null;
    failureReason: string | null;
    createdAt: string;
    createdBy: { name: string } | null;
    reachedStripe: boolean;
  }[];
  audit: { id: string; action: string; data: Record<string, unknown>; createdAt: string; actorName: string | null }[];
}
