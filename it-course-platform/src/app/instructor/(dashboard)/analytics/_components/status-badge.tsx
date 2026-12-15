import { Activity, AlertTriangle, CheckCircle2, OctagonAlert, UserPlus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { RISK_META } from '@/lib/analytics';
import type { RiskLevel } from '@/types/analytics';

const RISK_ICON = { high: OctagonAlert, watch: AlertTriangle, ok: Activity, new: UserPlus, done: CheckCircle2 } as const;

// Trạng thái luôn có icon + chữ (Paired-Signal Rule).
export function RiskBadge({ level }: { level: RiskLevel }) {
  const Icon = RISK_ICON[level];
  return (
    <Badge variant={RISK_META[level].tone}>
      <Icon aria-hidden />
      {RISK_META[level].label}
    </Badge>
  );
}
