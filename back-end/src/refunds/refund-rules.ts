import type { OrderStatus } from '@prisma/client';

export const REFUND_WINDOW_DAYS = 7;
const WINDOW_MS = REFUND_WINDOW_DAYS * 86_400_000;
const REFUNDABLE_ORDER: OrderStatus[] = ['paid', 'partially_refunded'];

export type RefundableItem = {
  unitPriceAmount: number;
  refundedAt: Date | null;
  orderStatus: OrderStatus;
  paidAt: Date | null;
  hasRequest: boolean;
  activeRefund: boolean; // có refund pending/succeeded
};
export type RefundBlock = 'NOT_REFUNDABLE' | 'ALREADY_REFUNDED' | 'REFUND_ALREADY_REQUESTED' | 'REFUND_WINDOW_CLOSED' | 'REFUND_IN_PROGRESS';

export const refundDeadline = (paidAt: Date) => new Date(paidAt.getTime() + WINDOW_MS);

export function issueBlock(i: Pick<RefundableItem, 'unitPriceAmount' | 'refundedAt' | 'orderStatus' | 'activeRefund'>): RefundBlock | null {
  if (i.refundedAt) return 'ALREADY_REFUNDED';
  if (i.unitPriceAmount <= 0 || !REFUNDABLE_ORDER.includes(i.orderStatus)) return 'NOT_REFUNDABLE';
  if (i.activeRefund) return 'REFUND_IN_PROGRESS';
  return null;
}

export function requestBlock(i: RefundableItem, now: Date): RefundBlock | null {
  if (!i.paidAt) return 'NOT_REFUNDABLE';
  const block = issueBlock(i);
  if (block) return block;
  if (i.hasRequest) return 'REFUND_ALREADY_REQUESTED';
  if (now >= refundDeadline(i.paidAt)) return 'REFUND_WINDOW_CLOSED';
  return null;
}

export const orderStatusAfter = (items: { refundedAt: Date | null }[]): 'refunded' | 'partially_refunded' =>
  items.every((i) => i.refundedAt) ? 'refunded' : 'partially_refunded';
