import { describe, expect, it } from 'vitest';
import { payoutNet } from '../revenue/payout-net.js';
import { issueBlock, orderStatusAfter, refundDeadline, requestBlock, type RefundableItem } from './refund-rules.js';

const paidAt = new Date('2026-12-01T10:00:00Z');
const base: RefundableItem = {
  unitPriceAmount: 499_000,
  refundedAt: null,
  orderStatus: 'paid',
  paidAt,
  hasRequest: false,
  activeRefund: false,
};
const at = (h: number) => new Date(paidAt.getTime() + h * 3_600_000);

describe('requestBlock', () => {
  it('trong 7 ngày kể từ lúc thanh toán thì gửi được', () => {
    expect(requestBlock(base, at(0))).toBeNull();
    expect(requestBlock(base, at(7 * 24 - 0.001))).toBeNull();
  });
  it('đủ 7×24 giờ là hết hạn', () => {
    expect(requestBlock(base, at(7 * 24))).toBe('REFUND_WINDOW_CLOSED');
  });
  it('đơn hoàn một phần vẫn yêu cầu được các khoá còn lại', () => {
    expect(requestBlock({ ...base, orderStatus: 'partially_refunded' }, at(1))).toBeNull();
  });
  it('đơn chưa trả, khoá 0₫, đã hoàn, đã có yêu cầu, đang hoàn thì chặn', () => {
    expect(requestBlock({ ...base, orderStatus: 'pending' }, at(1))).toBe('NOT_REFUNDABLE');
    expect(requestBlock({ ...base, paidAt: null }, at(1))).toBe('NOT_REFUNDABLE');
    expect(requestBlock({ ...base, unitPriceAmount: 0 }, at(1))).toBe('NOT_REFUNDABLE');
    expect(requestBlock({ ...base, refundedAt: at(1) }, at(2))).toBe('ALREADY_REFUNDED');
    expect(requestBlock({ ...base, hasRequest: true }, at(1))).toBe('REFUND_ALREADY_REQUESTED');
    expect(requestBlock({ ...base, activeRefund: true }, at(1))).toBe('REFUND_IN_PROGRESS');
  });
});

describe('issueBlock', () => {
  it('admin hoàn được cả khi quá 7 ngày', () => {
    expect(issueBlock({ ...base })).toBeNull();
  });
  it('chặn khoá 0₫, đơn chưa trả, đã hoàn, đang hoàn', () => {
    expect(issueBlock({ ...base, unitPriceAmount: 0 })).toBe('NOT_REFUNDABLE');
    expect(issueBlock({ ...base, orderStatus: 'failed' })).toBe('NOT_REFUNDABLE');
    expect(issueBlock({ ...base, refundedAt: paidAt })).toBe('ALREADY_REFUNDED');
    expect(issueBlock({ ...base, refundedAt: paidAt, orderStatus: 'refunded' })).toBe('ALREADY_REFUNDED');
    expect(issueBlock({ ...base, activeRefund: true })).toBe('REFUND_IN_PROGRESS');
  });
});

describe('refundDeadline', () => {
  it('là đúng 7 ngày sau lúc thanh toán', () => {
    expect(refundDeadline(paidAt).toISOString()).toBe('2026-12-08T10:00:00.000Z');
  });
});

describe('orderStatusAfter', () => {
  it('hoàn hết mọi khoá thì cả đơn là refunded', () => {
    expect(orderStatusAfter([{ refundedAt: paidAt }, { refundedAt: paidAt }])).toBe('refunded');
    expect(orderStatusAfter([{ refundedAt: paidAt }, { refundedAt: null }])).toBe('partially_refunded');
  });
});

describe('payoutNet', () => {
  it('trừ khoản bị hoàn vào phần mới kiếm', () => {
    expect(payoutNet(500_000, 100_000, 200_000)).toBe(400_000);
  });
  it('dưới ngưỡng hoặc âm thì dồn kỳ sau', () => {
    expect(payoutNet(250_000, 100_000, 200_000)).toBeNull();
    expect(payoutNet(0, 300_000, 200_000)).toBeNull();
  });
  it('đúng bằng ngưỡng thì chi', () => {
    expect(payoutNet(200_000, 0, 200_000)).toBe(200_000);
  });
});
