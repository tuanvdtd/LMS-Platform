import { CircleCheck, Hourglass, TriangleAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Empty, EmptyContent, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { PAYOUT_STATUS_LABEL, type PayoutStatus } from '@/types/revenue';

export function PayoutStatusBadge({ status }: { status: PayoutStatus }) {
  const Icon = status === 'paid' ? CircleCheck : Hourglass;
  return (
    <Badge variant={status === 'paid' ? 'success' : 'warning'}>
      <Icon data-icon="inline-start" aria-hidden />
      {PAYOUT_STATUS_LABEL[status]}
    </Badge>
  );
}

export function LoadError({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <Empty className="rounded-2xl border bg-card">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TriangleAlert />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" onClick={onRetry}>
          Thử lại
        </Button>
      </EmptyContent>
    </Empty>
  );
}
