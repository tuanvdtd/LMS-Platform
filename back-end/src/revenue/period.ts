import { REFUND_WINDOW_DAYS } from '../refunds/refund-rules.js';

const VN_OFFSET_MS = 7 * 3600_000; // Asia/Ho_Chi_Minh không có giờ mùa hè

// Kỳ YYYY-MM kết thúc lúc 00:00 ngày 1 tháng sau giờ VN. Date.UTC nhận tháng 0-based,
// nên truyền thẳng tháng 1-based = tháng sau.
export function periodEnd(period: string): Date {
  const [y, m] = period.split('-').map(Number);
  return new Date(Date.UTC(y, m, 1) - VN_OFFSET_MS);
}

// Chờ mọi đơn trong kỳ hết hạn yêu cầu hoàn tiền: 00:00 ngày 8 tháng sau.
export const closableAt = (period: string) => new Date(periodEnd(period).getTime() + REFUND_WINDOW_DAYS * 86_400_000);

export const isClosable = (period: string, now = new Date()) => closableAt(period).getTime() <= now.getTime();

const shift = (period: string, months: number) => {
  const [y, m] = period.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + months, 1)).toISOString().slice(0, 7);
};

// Các kỳ chưa chốt, mới nhất trước. Chốt một kỳ gom mọi khoản trước đó nên kỳ cũ hơn kỳ đã chốt cuối không còn gì để chốt.
export function openPeriods(lastClosed: string | null, now = new Date()): string[] {
  const current = new Date(now.getTime() + VN_OFFSET_MS).toISOString().slice(0, 7);
  const first = lastClosed ? shift(lastClosed, 1) : shift(current, -1);
  const out: string[] = [];
  for (let p = current; p >= first; p = shift(p, -1)) out.push(p);
  return out;
}
