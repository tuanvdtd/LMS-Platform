const DAY = 86_400_000;
export const COUPON_MAX_DAYS = { fixed_price: 31, free: 5 } as const;
export type CouponType = keyof typeof COUPON_MAX_DAYS;

const STEP = 15;
// BE chấp nhận giờ bắt đầu trễ tối đa 5 phút; chừa 1 phút cho lúc gửi.
const START_GRACE = 4 * 60_000;
const two = (n: number) => String(n).padStart(2, '0');
// 23:59 để coupon chạy trọn ngày cuối.
export const TIMES = [...Array.from({ length: 1440 / STEP }, (_, i) => `${two(Math.floor((i * STEP) / 60))}:${two((i * STEP) % 60)}`), '23:59'];

// Mốc 15 phút gần nhất chưa tới.
export const nextSlot = (now: number) => (Math.floor(now / (STEP * 60_000)) + 1) * STEP * 60_000;

// dayStart = 00:00 giờ VN của ngày đã chọn; VN không đổi giờ mùa hè nên cộng phút là đủ.
export function instantOf(dayStart: number, time: string): number {
  const [h, m] = time.split(':').map(Number);
  return dayStart + (h * 60 + m) * 60_000;
}

export const startPassed = (start: number, now: number) => start < now - START_GRACE;

export function windowProblem(start: number, end: number, type: CouponType, now: number): string | null {
  if (startPassed(start, now)) return 'Thời điểm bắt đầu đã qua, vui lòng chọn giờ khác';
  if (end <= start) return 'Thời điểm kết thúc phải sau thời điểm bắt đầu';
  if (end - start > COUPON_MAX_DAYS[type] * DAY)
    return `${type === 'free' ? 'Coupon miễn phí' : 'Coupon giá cố định'} kéo dài tối đa ${COUPON_MAX_DAYS[type]} ngày`;
  return null;
}

export function durationText(ms: number): string {
  const minutes = Math.round(ms / 60_000);
  const parts = [
    [Math.floor(minutes / 1440), 'ngày'],
    [Math.floor((minutes % 1440) / 60), 'giờ'],
    [minutes % 60, 'phút'],
  ].filter(([n]) => n);
  return parts.slice(0, 2).map(([n, unit]) => `${n} ${unit}`).join(' ');
}
