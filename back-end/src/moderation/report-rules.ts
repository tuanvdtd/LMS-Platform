import type { ReportReason } from '@prisma/client';

export const REPORT_DAILY_LIMIT = 10;
export const REASON_ORDER: ReportReason[] = ['inaccurate', 'copyright', 'inappropriate', 'spam', 'other'];

export function topReason(reasons: ReportReason[]): ReportReason | null {
  const n = new Map<ReportReason, number>();
  for (const r of reasons) n.set(r, (n.get(r) ?? 0) + 1);
  let best: ReportReason | null = null;
  for (const r of REASON_ORDER) if ((n.get(r) ?? 0) > (best ? n.get(best)! : 0)) best = r;
  return best;
}
