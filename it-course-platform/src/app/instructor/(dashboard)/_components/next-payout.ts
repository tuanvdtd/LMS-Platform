import { addMonths, startOfMonth } from 'date-fns';
import { fmtDate, nowVN } from '@/lib/date';
import { formatVnd, PAYOUT_MIN_VND, type EarningsSummary } from '@/types/revenue';

// Kỳ chốt lúc 00:00 ngày 1 hằng tháng, giờ VN.
export const nextCloseDate = () => fmtDate(startOfMonth(addMonths(nowVN(), 1)));

// Khoản tiền vào tài khoản sớm nhất: kỳ đã chốt đang chờ chuyển khoản, rồi mới tới số dư của kỳ đang mở.
export function nextPayout(s: EarningsSummary): { label: string; amount: number; note: string } {
  if (s.pending > 0) return { label: 'Sắp nhận', amount: s.pending, note: 'Kỳ đã chốt, Aolumi đang chuyển khoản cho bạn' };
  if (s.unsettled >= PAYOUT_MIN_VND) {
    return { label: 'Kỳ tới', amount: s.unsettled, note: `Chốt ngày ${nextCloseDate()}, sau đó chuyển khoản cho bạn` };
  }
  if (s.unsettled > 0) {
    return {
      label: 'Kỳ tới',
      amount: s.unsettled,
      note: `Chưa đủ ${formatVnd(PAYOUT_MIN_VND)} để chuyển khoản, số dư được cộng dồn sang kỳ sau`,
    };
  }
  return { label: 'Kỳ tới', amount: 0, note: `Chưa có doanh thu mới. Kỳ này chốt ngày ${nextCloseDate()}` };
}

// Ba bước của một khoản doanh thu, dùng làm số phụ cạnh khoản kế tiếp.
export function payoutSteps(s: EarningsSummary) {
  return [
    {
      label: 'Chờ chốt',
      value: formatVnd(s.unsettled),
      note:
        s.deductions > 0
          ? `Đã trừ ${formatVnd(s.deductions)} của khoá bị hoàn tiền sau khi đã vào kỳ trước`
          : `Chốt ngày ${nextCloseDate()}. Từ ${formatVnd(PAYOUT_MIN_VND)} sẽ được chuyển khoản`,
    },
    { label: 'Chờ chuyển khoản', value: formatVnd(s.pending), note: 'Đã chốt, đang chuyển vào tài khoản của bạn' },
    { label: 'Đã nhận', value: formatVnd(s.paid), note: 'Tổng tiền đã vào tài khoản của bạn' },
  ];
}
