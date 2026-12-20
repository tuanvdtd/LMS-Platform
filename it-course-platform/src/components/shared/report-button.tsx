'use client';

import { Flag } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { apiMessage } from '@/lib/api/checkout';
import { createReport } from '@/lib/api/reports';
import { authClient } from '@/lib/auth-client';
import { isStaff } from '@/lib/instructor-role';
import { cn } from '@/lib/utils';
import { REPORT_DETAIL_MAX, REPORT_REASONS, type ReportReason, type ReportTarget } from '@/types/report';

export function ReportButton({
  targetType,
  targetId,
  ownerId,
  className,
}: {
  targetType: ReportTarget;
  targetId: string;
  ownerId: string | null;
  className?: string;
}) {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [detail, setDetail] = useState('');
  const [busy, setBusy] = useState(false);
  const user = session?.user;
  if (isPending || (user && (user.id === ownerId || isStaff(user)))) return null;

  const isOther = reason === 'other';
  const missingDetail = isOther && !detail.trim();

  function start() {
    if (!user) return router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    setOpen(true);
  }

  async function submit() {
    if (!reason || missingDetail) return;
    setBusy(true);
    try {
      await createReport({ targetType, targetId, reason, detail: detail.trim() || undefined });
      toast.success('Cảm ơn bạn, đội ngũ sẽ xem xét báo cáo này.');
      setOpen(false);
      setReason(null);
      setDetail('');
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={start}
        className={cn(
          'inline-flex min-h-9 items-center gap-1 rounded-sm text-xs sm:min-h-6 text-muted-foreground outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50',
          className,
        )}
      >
        <Flag size={12} aria-hidden /> Báo cáo vi phạm
      </button>
      <Dialog open={open} onOpenChange={(v) => !busy && setOpen(v)}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Báo cáo vi phạm</DialogTitle>
            <DialogDescription>Đội ngũ Aolumi sẽ xem xét báo cáo. Danh tính của bạn không được tiết lộ cho người bị báo cáo.</DialogDescription>
          </DialogHeader>
          <RadioGroup value={reason ?? ''} onValueChange={(v) => setReason(v as ReportReason)} aria-label="Lý do báo cáo">
            {REPORT_REASONS.map((r) => (
              <Label key={r.value} className="flex items-center gap-2.5 py-1 text-sm font-normal">
                <RadioGroupItem value={r.value} />
                {r.label}
              </Label>
            ))}
          </RadioGroup>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="report-detail" className="text-sm">
              Mô tả thêm {isOther && <span className="text-destructive">(bắt buộc)</span>}
            </Label>
            <Textarea
              id="report-detail"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              maxLength={REPORT_DETAIL_MAX}
              rows={4}
              aria-required={isOther}
              placeholder="Mô tả vấn đề bạn gặp..."
            />
            <p className="self-end text-xs text-muted-foreground tabular-nums">
              {detail.length}/{REPORT_DETAIL_MAX}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>
              Huỷ
            </Button>
            <Button variant="destructive" onClick={submit} disabled={!reason || missingDetail || busy}>
              Gửi báo cáo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
