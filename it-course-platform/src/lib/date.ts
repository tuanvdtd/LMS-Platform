import { format } from 'date-fns';
import { TZDate, tz } from '@date-fns/tz';
import { vi } from 'date-fns/locale';

type DateIn = Date | string | number;

// Luôn theo giờ Việt Nam: trang render trên server (UTC) và trình duyệt ra cùng một ngày.
const VN_TZ = 'Asia/Ho_Chi_Minh';
const VN = tz(VN_TZ);

export const fmt = (d: DateIn, pattern: string) => format(d, pattern, { in: VN, locale: vi });
export const fmtDate = (d: DateIn) => fmt(d, 'dd/MM/yyyy');
export const fmtDateTime = (d: DateIn) => fmt(d, 'HH:mm dd/MM/yyyy');
// Mốc "bây giờ" để cộng trừ ngày tháng theo lịch VN.
export const nowVN = () => toVN(Date.now());
export const toVN = (ms: number) => new TZDate(ms, VN_TZ);
