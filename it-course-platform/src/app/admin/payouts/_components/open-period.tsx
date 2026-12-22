'use client';

import { useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { ArrowRight, CalendarClock, CircleCheck, Hourglass, TriangleAlert, type LucideIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useKeyed } from '@/app/instructor/(dashboard)/analytics/_components/use-keyed';
import { PeriodSkeleton } from '@/components/skeletons/admin-payouts-skeleton';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { closePeriod, getPeriodPreview } from '@/lib/api/admin';
import { fmtDate } from '@/lib/date';
import { formatPeriod, formatVnd, type PayoutPeriod, type PlanLine } from '@/types/revenue';
import { LoadError } from './payout-ui';

type Result = { label: string; icon: LucideIcon; variant: 'success' | 'secondary' | 'danger' | 'warning' };

function resultOf(l: PlanLine): Result {
  if (l.outcome === 'create' || l.outcome === 'update') return { label: 'Sẽ chi trả', icon: CircleCheck, variant: 'success' };
  if (l.outcome === 'no_bank') return { label: 'Thiếu tài khoản', icon: TriangleAlert, variant: 'danger' };
  if (l.held > 0 && l.net === 0) return { label: 'Chờ xử lý hoàn tiền', icon: Hourglass, variant: 'warning' };
  return { label: 'Dồn sang kỳ sau', icon: ArrowRight, variant: 'secondary' };
}
const isPaying = (l: PlanLine) => l.outcome === 'create' || l.outcome === 'update';

export function OpenPeriodView({ period: p, onClosed }: { period: PayoutPeriod; onClosed: () => void }) {
  const { data, error, reload } = useKeyed(p.period, getPeriodPreview);
  const [confirming, setConfirming] = useState(false);
  const [closing, setClosing] = useState(false);

  async function close() {
    setClosing(true);
    try {
      const r = await closePeriod(p.period);
      toast.success(r.created + r.updated > 0 ? `Đã chốt kỳ, có ${r.created + r.updated} khoản cần chuyển` : 'Đã chốt kỳ');
      onClosed();
    } catch (e) {
      setConfirming(false);
      toast.error(
        axios.isAxiosError(e) && e.response?.data?.code === 'PERIOD_CLOSING'
          ? 'Kỳ này đang được chốt, vui lòng thử lại sau'
          : 'Không thể chốt kỳ, vui lòng thử lại',
      );
    } finally {
      setClosing(false);
    }
  }

  if (error) return <LoadError title="Không thể tải số liệu của kỳ" onRetry={reload} />;
  if (!data) return <PeriodSkeleton />;

  const paying = data.lines.filter(isPaying);
  const total = paying.reduce((n, l) => n + l.net, 0);
  const waiting = data.lines.length - paying.length;

  return (
    <section aria-labelledby="period-title" className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="period-title" className="text-xl font-extrabold">{formatPeriod(p.period)}</h2>
          <p className="mt-1 max-w-[65ch] text-sm text-muted-foreground">
            {p.closable
              ? 'Mọi đơn trong kỳ đã hết hạn yêu cầu hoàn tiền. Kiểm tra danh sách rồi chốt kỳ.'
              : `Có thể chốt từ ${fmtDate(p.closableAt)}, khi mọi đơn trong kỳ đã hết hạn yêu cầu hoàn tiền.`}
          </p>
        </div>
        <Badge variant={p.closable ? 'warning' : 'secondary'}>
          <CalendarClock data-icon="inline-start" aria-hidden />
          {p.closable ? 'Chờ chốt' : 'Đang mở'}
        </Badge>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border bg-card p-5">
        <div>
          <p className="text-sm text-muted-foreground">{p.closable ? 'Sẽ chi trả' : 'Sẽ chi trả theo số liệu hiện tại'}</p>
          <p className="text-2xl font-extrabold tabular-nums">{formatVnd(total)}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {paying.length} giảng viên đủ điều kiện{waiting > 0 && `, ${waiting} chưa đủ điều kiện`}
          </p>
        </div>
        {p.closable && <Button onClick={() => setConfirming(true)}>Chốt kỳ</Button>}
      </div>

      {data.lines.length === 0 ? (
        <p className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">Chưa có doanh thu nào chờ chốt.</p>
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead className="px-5">Giảng viên</TableHead>
                <TableHead className="text-right">Số dư</TableHead>
                <TableHead className="px-5">Khi chốt kỳ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.lines.map((l) => {
                const r = resultOf(l);
                return (
                  <TableRow key={l.instructor.id}>
                    <TableCell className="px-5 whitespace-normal">
                      <Link href={`/admin/users/${l.instructor.id}`} className="font-medium hover:text-primary hover:underline">
                        {l.instructor.name}
                      </Link>
                      <div className="text-xs text-muted-foreground [overflow-wrap:anywhere]">{l.instructor.email}</div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      <span className="font-semibold">{formatVnd(l.net)}</span>
                      {l.clawback > 0 && <div className="text-xs text-muted-foreground">Đã trừ {formatVnd(l.clawback)} hoàn tiền</div>}
                      {l.held > 0 && <div className="text-xs text-warning">{formatVnd(l.held)} đang chờ xử lý hoàn tiền</div>}
                    </TableCell>
                    <TableCell className="px-5">
                      <Badge variant={r.variant}>
                        <r.icon data-icon="inline-start" aria-hidden />
                        {r.label}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <p className="border-t px-5 py-3 text-sm text-muted-foreground">Số dư dưới {formatVnd(data.minAmount)} được dồn sang kỳ sau.</p>
        </div>
      )}

      <AlertDialog open={confirming} onOpenChange={(o) => !closing && setConfirming(o)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Chốt kỳ {formatPeriod(p.period).toLowerCase()}?</AlertDialogTitle>
            <AlertDialogDescription>
              {paying.length > 0
                ? `${paying.length} giảng viên sẽ được chi trả tổng cộng ${formatVnd(total)}.`
                : 'Kỳ này không có giảng viên nào đủ điều kiện chi trả.'}
              {waiting > 0 && ` Số dư của ${waiting} giảng viên còn lại chuyển sang kỳ sau.`} Kỳ đã chốt không mở lại được.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="ghost" disabled={closing}>
              Huỷ
            </AlertDialogCancel>
            <Button onClick={() => void close()} isLoading={closing}>
              Chốt kỳ
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
