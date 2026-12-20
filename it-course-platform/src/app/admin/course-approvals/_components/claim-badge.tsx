import { Eye, UserRoundCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { ApprovalClaim } from '@/types/course-approval';

export function ClaimBadge({ claim, mine }: { claim: ApprovalClaim; mine: boolean }) {
  return (
    <Badge variant={mine ? 'info' : 'warning'} className="max-w-full">
      {mine ? <UserRoundCheck aria-hidden /> : <Eye aria-hidden />}
      <span className="truncate">{mine ? 'Bạn đang duyệt' : `${claim.user.name} đang duyệt`}</span>
    </Badge>
  );
}
