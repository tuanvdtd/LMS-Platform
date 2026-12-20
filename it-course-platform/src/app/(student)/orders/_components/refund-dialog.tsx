'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { apiMessage } from '@/lib/api/checkout';
import { requestRefund } from '@/lib/api/refunds';
import { formatVnd } from '@/types/revenue';
import { REFUND_NOTE_MAX, REFUND_REASONS, type RefundReason } from '@/types/refund';

export function RefundDialog({
  item,
  open,
  onOpenChange,
  onSent,
}: {
  item: { id: string; title: string; amount: number };
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSent: () => void;
}) {
  const [reason, setReason] = useState<RefundReason | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!reason) return;
    setBusy(true);
    try {
      await requestRefund(item.id, { reason, note: note.trim() || undefined });
      toast.success('Đã gửi yêu cầu. Aolumi sẽ phản hồi qua thông báo và email.');
      onOpenChange(false);
      setReason(null);
      setNote('');
      onSent();
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !busy && onOpenChange(v)}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Yêu cầu hoàn tiền</DialogTitle>
          <DialogDescription>
            Khoá <span className="font-medium text-foreground">{item.title}</span> · {formatVnd(item.amount)}. Nếu yêu cầu được duyệt, tiền sẽ được hoàn về phương thức thanh toán ban đầu và bạn không còn quyền truy cập khoá học. Mỗi khoá học chỉ được gửi yêu cầu một lần.
          </DialogDescription>
        </DialogHeader>
        <RadioGroup value={reason ?? ''} onValueChange={(v) => setReason(v as RefundReason)} aria-label="Lý do hoàn tiền">
          {REFUND_REASONS.map((r) => (
            <Label key={r.value} className="flex items-center gap-2.5 py-1 text-sm font-normal">
              <RadioGroupItem value={r.value} />
              {r.label}
            </Label>
          ))}
        </RadioGroup>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="refund-note" className="text-sm">
            Mô tả thêm
          </Label>
          <Textarea
            id="refund-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={REFUND_NOTE_MAX}
            rows={4}
            placeholder="Ví dụ: khoá không có chương 3 như mô tả, bị trừ tiền hai lần lúc 10:15…"
          />
          <p className="self-end text-xs text-muted-foreground tabular-nums">
            {note.length}/{REFUND_NOTE_MAX}
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
            Huỷ
          </Button>
          <Button onClick={submit} disabled={!reason || busy}>
            Gửi yêu cầu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
