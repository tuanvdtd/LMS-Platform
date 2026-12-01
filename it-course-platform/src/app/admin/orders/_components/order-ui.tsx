import { Award, CircleCheck, CircleX, Hourglass, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ORDER_STATUS_LABEL, type Learning, type OrderStatus } from '@/types/refund';

export const orderCode = (id: string) => `#${id.slice(-8).toUpperCase()}`;

const TONE: Record<OrderStatus, { icon: typeof CircleCheck; className: string }> = {
  paid: { icon: CircleCheck, className: 'bg-success-soft text-success' },
  partially_refunded: { icon: RotateCcw, className: 'bg-secondary text-secondary-foreground' },
  refunded: { icon: RotateCcw, className: 'bg-secondary text-secondary-foreground' },
  pending: { icon: Hourglass, className: 'bg-warning-soft text-warning' },
  failed: { icon: CircleX, className: 'bg-danger-soft text-danger' },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { icon: Icon, className } = TONE[status];
  return (
    <Badge className={cn('gap-1 font-semibold', className)}>
      <Icon aria-hidden />
      {ORDER_STATUS_LABEL[status]}
    </Badge>
  );
}

// % đã học và chứng chỉ: chỉ để admin cân nhắc, nên dùng màu cảnh báo chứ không chặn.
export function LearningCell({ progressPct, certificate }: Learning) {
  const high = (progressPct ?? 0) >= 50;
  const cert = certificate && !certificate.revokedAt;
  return (
    <div className="flex flex-col gap-0.5 text-sm">
      <span className={cn('tabular-nums', high ? 'font-medium text-warning' : 'text-foreground')}>
        {progressPct === null ? 'Chưa ghi danh' : `${Math.round(progressPct)}%`}
      </span>
      {cert && (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-warning">
          <Award className="size-3" aria-hidden /> Đã nhận chứng chỉ
        </span>
      )}
    </div>
  );
}
