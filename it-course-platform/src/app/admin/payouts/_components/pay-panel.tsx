'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import axios from 'axios';
import { CircleCheck, Copy, TriangleAlert } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { markPayoutPaid, reopenPayout } from '@/lib/api/admin';
import { fmtDateTime } from '@/lib/date';
import { formatVnd, type PeriodPayout } from '@/types/revenue';
import { PayoutStatusBadge } from './payout-ui';

const MIN_REASON = 5;

export function PayPanel({
  payout: p,
  bankName,
  focusRef,
  onChanged,
}: {
  payout: PeriodPayout;
  bankName: string;
  focusRef: boolean;
  onChanged: (paidId?: string) => void;
}) {
  return (
    <section aria-labelledby="pay-title" className="rounded-2xl border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 id="pay-title" className="font-bold">{p.instructor.name}</h3>
        <PayoutStatusBadge status={p.status} />
      </div>
      <p className="mt-1 text-2xl font-extrabold tabular-nums">{formatVnd(p.amount)}</p>
      {p.status === 'pending' ? (
        <PendingBody payout={p} bankName={bankName} focusRef={focusRef} onChanged={onChanged} />
      ) : (
        <PaidBody payout={p} bankName={bankName} onChanged={onChanged} />
      )}
      <Link href={`/admin/payouts/${p.id}`} className={buttonVariants({ variant: 'link', size: 'sm', className: 'mt-2 w-full' })}>
        Xem đơn hàng của khoản này
      </Link>
    </section>
  );
}

function PendingBody({
  payout: p,
  bankName,
  focusRef,
  onChanged,
}: {
  payout: PeriodPayout;
  bankName: string;
  focusRef: boolean;
  onChanged: (paidId?: string) => void;
}) {
  const [txnRef, setTxnRef] = useState('');
  const [saving, setSaving] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    if (!txnRef.trim() || saving) return;
    setSaving(true);
    try {
      await markPayoutPaid(p, txnRef.trim());
      toast.success(`Đã ghi nhận trả ${formatVnd(p.amount)} cho ${p.instructor.name}`);
      onChanged(p.id);
    } catch (err) {
      const code = axios.isAxiosError(err) ? err.response?.data?.code : null;
      if (code === 'PAYOUT_CHANGED') {
        toast.error('Số tiền hoặc tài khoản nhận vừa thay đổi. Vui lòng kiểm tra lại trước khi ghi nhận.');
        onChanged();
      } else if (code === 'PAYOUT_ALREADY_PAID') {
        toast.error('Khoản này đã được ghi nhận trước đó');
        onChanged();
      } else {
        toast.error('Không thể ghi nhận, vui lòng thử lại');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {p.qrUrl && !qrFailed ? (
        <Image
          src={p.qrUrl}
          alt={`Mã QR chuyển ${formatVnd(p.amount)} cho ${p.bankAccountName}`}
          width={192}
          height={227}
          className="mx-auto mt-4 rounded-lg border"
          unoptimized
          onError={() => setQrFailed(true)}
        />
      ) : (
        <p className="mt-4 rounded-lg bg-muted p-3 text-sm text-muted-foreground">Không thể tải mã QR. Chuyển khoản theo thông tin bên dưới.</p>
      )}
      <dl className="mt-4 flex flex-col gap-2 text-sm">
        <Row label="Ngân hàng">{bankName}</Row>
        <Row label="Số tài khoản" copy={p.bankAccountNo}>
          <span className="font-mono">{p.bankAccountNo}</span>
        </Row>
        <Row label="Chủ tài khoản">{p.bankAccountName}</Row>
        <Row label="Nội dung" copy={p.code}>
          <span className="font-mono">{p.code}</span>
        </Row>
      </dl>
      {p.nameMatches && (
        <p className="mt-3 flex items-center gap-1.5 text-sm text-success">
          <CircleCheck className="size-4 shrink-0" aria-hidden /> Khớp họ tên đã xác minh
        </p>
      )}
      {(p.nameMatches === false || p.bankChangedAt) && (
        <Alert variant="warning" className="mt-3">
          <TriangleAlert aria-hidden />
          <AlertDescription>
            {p.nameMatches === false && <p>Chủ tài khoản khác họ tên đã xác minh ({p.identityName}).</p>}
            {p.bankChangedAt && <p>Giảng viên đổi tài khoản nhận tiền lúc {fmtDateTime(p.bankChangedAt)}, sau khi chốt kỳ.</p>}
          </AlertDescription>
        </Alert>
      )}
      <form onSubmit={(e) => void pay(e)} className="mt-4 flex flex-col gap-2 border-t pt-4">
        <Label htmlFor="txn">Mã giao dịch ngân hàng</Label>
        <Input
          id="txn"
          maxLength={64}
          value={txnRef}
          onChange={(e) => setTxnRef(e.target.value)}
          autoFocus={focusRef}
          autoComplete="off"
          required
          className="font-mono"
        />
        <Button type="submit" disabled={!txnRef.trim()} isLoading={saving}>
          Ghi nhận đã chuyển
        </Button>
      </form>
    </>
  );
}

function PaidBody({ payout: p, bankName, onChanged }: { payout: PeriodPayout; bankName: string; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  async function reopen() {
    setSaving(true);
    try {
      await reopenPayout(p.id, reason.trim());
      toast.success('Đã đưa khoản về chờ trả');
      onChanged();
    } catch (e) {
      if (axios.isAxiosError(e) && e.response?.data?.code === 'PAYOUT_NOT_PAID') {
        toast.error('Khoản này đã được mở lại trước đó');
        onChanged();
      } else {
        toast.error('Không thể mở lại khoản này, vui lòng thử lại');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <dl className="mt-4 flex flex-col gap-2 text-sm">
        <Row label="Trả lúc">{p.paidAt ? fmtDateTime(p.paidAt) : '—'}</Row>
        <Row label="Người ghi nhận">{p.paidByName ?? '—'}</Row>
        <Row label="Mã giao dịch">
          {p.bankTxnRef ? <span className="font-mono [overflow-wrap:anywhere]">{p.bankTxnRef}</span> : 'Không có'}
        </Row>
        <Row label="Tài khoản">
          {bankName} <span className="font-mono">••{p.bankAccountNo.slice(-4)}</span>
        </Row>
      </dl>
      <Button variant="outline" className="mt-4 w-full" onClick={() => setOpen(true)}>
        Chuyển không thành công
      </Button>
      <AlertDialog open={open} onOpenChange={(o) => !saving && setOpen(o)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Đưa khoản này về chờ trả?</AlertDialogTitle>
            <AlertDialogDescription>
              Dùng khi ngân hàng trả lại tiền hoặc ghi nhận nhầm. {p.instructor.name} sẽ nhận thông báo kiểm tra lại tài khoản nhận tiền.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor="reopen-reason">Lý do</Label>
            <Textarea id="reopen-reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder="Ví dụ: ngân hàng báo sai số tài khoản" />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel variant="ghost" disabled={saving}>
              Huỷ
            </AlertDialogCancel>
            <Button onClick={() => void reopen()} disabled={reason.trim().length < MIN_REASON} isLoading={saving}>
              Đưa về chờ trả
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function Row({ label, copy, children }: { label: string; copy?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-7 items-center justify-between gap-3">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="flex min-w-0 items-center gap-1 text-right font-medium">
        <span className="min-w-0">{children}</span>
        {copy && (
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={`Sao chép ${label.toLowerCase()}`}
            onClick={() =>
              navigator.clipboard.writeText(copy).then(
                () => toast.success('Đã sao chép'),
                () => toast.error('Không thể sao chép'),
              )
            }
          >
            <Copy />
          </Button>
        )}
      </dd>
    </div>
  );
}
