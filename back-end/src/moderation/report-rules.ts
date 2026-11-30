import type { ReportReason } from '@prisma/client';

export const REPORT_DAILY_LIMIT = 10;
export const REASON_ORDER: ReportReason[] = ['harmful', 'inaccurate', 'copyright', 'inappropriate', 'spam', 'other'];

// Chỉ một báo cáo "có hại" cũng đủ làm lý do chính: admin cần thấy ngay nội dung phải xử lý gấp, không để bị số đông lý do nhẹ che đi.
export function topReason(reasons: ReportReason[]): ReportReason | null {
  if (reasons.includes('harmful')) return 'harmful';
  const n = new Map<ReportReason, number>();
  for (const r of reasons) n.set(r, (n.get(r) ?? 0) + 1);
  let best: ReportReason | null = null;
  for (const r of REASON_ORDER) if ((n.get(r) ?? 0) > (best ? n.get(best)! : 0)) best = r;
  return best;
}
