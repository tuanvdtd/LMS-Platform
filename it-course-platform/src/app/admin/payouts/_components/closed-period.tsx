'use client';

import { useEffect, useRef, useState } from 'react';
import { CircleCheck, Hourglass, RotateCcw, Lock } from 'lucide-react';
import { useKeyed } from '@/app/instructor/(dashboard)/analytics/_components/use-keyed';
import { PeriodSkeleton } from '@/components/skeletons/admin-payouts-skeleton';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getClosedPeriod } from '@/lib/api/admin';
import { getVietQrBanks } from '@/lib/api/revenue';
import { fmtDateTime } from '@/lib/date';
import { cn } from '@/lib/utils';
import { formatPeriod, formatVnd, type PeriodLogEntry, type VietQrBank } from '@/types/revenue';
import { PayPanel } from './pay-panel';
import { LoadError, PayoutStatusBadge } from './payout-ui';

export function ClosedPeriodView({ period, onChanged }: { period: string; onChanged: () => void }) {
  const { data, error, reload } = useKeyed(period, getClosedPeriod, { keepPrevious: true });
  const [picked, setPicked] = useState<string | null>(null);
  const [justPaid, setJustPaid] = useState(false);
  const [banks, setBanks] = useState<VietQrBank[]>([]);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getVietQrBanks().then(setBanks, () => undefined);
  }, []);

  if (error && !data) return <LoadError title="Không thể tải kỳ chi trả" onRetry={reload} />;
  if (!data) return <PeriodSkeleton />;

  const { payouts } = data;
  const pending = payouts.filter((p) => p.status === 'pending');
  const total = payouts.reduce((n, p) => n + p.amount, 0);
  const left = pending.reduce((n, p) => n + p.amount, 0);
  const selected = payouts.find((p) => p.id === picked) ?? pending[0] ?? payouts[0];
  const bankName = (bin: string) => banks.find((b) => b.bin === bin)?.shortName ?? `Ngân hàng ${bin}`;

  function changed(paidId?: string) {
    if (paidId) {
      const i = payouts.findIndex((p) => p.id === paidId);
      const next = [...payouts.slice(i + 1), ...payouts.slice(0, i)].find((p) => p.status === 'pending');
      setPicked(next?.id ?? paidId);
      setJustPaid(!!next);
    }
    reload();
    onChanged();
  }

  return (
    <section aria-labelledby="period-title" className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="period-title" className="text-xl font-extrabold">{formatPeriod(period)}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Chốt lúc {fmtDateTime(data.closedAt)}
            {data.closedByName && ` bởi ${data.closedByName}`}
          </p>
        </div>
        <Badge variant={pending.length ? 'warning' : 'success'}>
          {pending.length ? <Hourglass data-icon="inline-start" aria-hidden /> : <CircleCheck data-icon="inline-start" aria-hidden />}
          {pending.length ? 'Đang chi trả' : 'Hoàn tất'}
        </Badge>
      </div>

      {payouts.length > 0 && (
        <div className="rounded-2xl border bg-card p-5">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
            <div>
              <p className="text-sm text-muted-foreground">Còn phải chuyển</p>
              <p className="text-2xl font-extrabold tabular-nums">{formatVnd(left)}</p>
            </div>
            <p className="text-sm text-muted-foreground tabular-nums">
              <span className="font-semibold text-foreground">
                {payouts.length - pending.length}/{payouts.length} giảng viên đã trả
              </span>
              , {formatVnd(total - left)} trên {formatVnd(total)}
            </p>
          </div>
          <Progress value={total ? ((total - left) / total) * 100 : 0} aria-label="Tiến độ chi trả" />
        </div>
      )}

      <Tabs defaultValue="payouts">
        <TabsList variant="line" aria-label="Nội dung kỳ">
          <TabsTrigger value="payouts">Chi trả</TabsTrigger>
          <TabsTrigger value="log">Nhật ký</TabsTrigger>
        </TabsList>
        <TabsContent value="payouts" className="pt-3">
          {!selected ? (
            <p className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">Kỳ này không có khoản nào cần chi trả.</p>
          ) : (
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
              <div className="overflow-hidden rounded-2xl border bg-card">
                <Table>
                  <TableHeader className="bg-muted">
                    <TableRow>
                      <TableHead className="px-4">Giảng viên</TableHead>
                      <TableHead className="text-right">Số tiền</TableHead>
                      <TableHead className="pr-4 pl-2 sm:pl-4">Trạng thái</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payouts.map((p) => {
                      const active = p.id === selected.id;
                      const pick = () => {
                        setPicked(p.id);
                        setJustPaid(false);
                        // Dưới lg khung trả tiền nằm dưới bảng.
                        if (!window.matchMedia('(min-width: 64rem)').matches) panel.current?.scrollIntoView({ block: 'start' });
                      };
                      return (
                        <TableRow key={p.id} onClick={pick} className={cn('cursor-pointer', active && 'bg-primary-soft hover:bg-primary-soft')}>
                          <TableCell className="px-4 whitespace-normal">
                            <button
                              type="button"
                              aria-pressed={active}
                              className="cursor-pointer rounded-sm text-left font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                            >
                              {p.instructor.name}
                            </button>
                            <div className="text-xs text-muted-foreground">
                              {bankName(p.bankBin)} <span className="tabular-nums">••{p.bankAccountNo.slice(-4)}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-semibold tabular-nums">{formatVnd(p.amount)}</TableCell>
                          <TableCell className="pr-4 pl-2 sm:pl-4">
                            <PayoutStatusBadge status={p.status} />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              <div ref={panel} className="scroll-mt-20 lg:sticky lg:top-20">
                <PayPanel
                  key={`${selected.id}-${selected.status}`}
                  payout={selected}
                  bankName={bankName(selected.bankBin)}
                  focusRef={justPaid}
                  onChanged={changed}
                />
              </div>
            </div>
          )}
        </TabsContent>
        <TabsContent value="log" className="pt-3">
          <PeriodLog entries={data.log} />
        </TabsContent>
      </Tabs>
    </section>
  );
}

const LOG_ICON = { close: Lock, paid: CircleCheck, reopen: RotateCcw };

function PeriodLog({ entries }: { entries: PeriodLogEntry[] }) {
  return (
    <ol className="divide-y rounded-2xl border bg-card">
      {entries.map((e) => {
        const Icon = LOG_ICON[e.kind];
        return (
          <li key={e.id} className="flex gap-3 px-5 py-3.5">
            <Icon className={cn('mt-0.5 size-4 shrink-0', e.kind === 'paid' ? 'text-success' : e.kind === 'reopen' ? 'text-warning' : 'text-muted-foreground')} aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="font-medium [overflow-wrap:anywhere]">
                {e.kind === 'close' && 'Chốt kỳ'}
                {e.kind === 'paid' && `Trả ${formatVnd(e.amount ?? 0)} cho ${e.instructorName}`}
                {e.kind === 'reopen' && `Mở lại khoản ${formatVnd(e.amount ?? 0)} của ${e.instructorName}`}
              </p>
              {e.kind !== 'close' && (
                <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
                  {e.bankTxnRef ? <>Mã giao dịch <span className="font-mono">{e.bankTxnRef}</span></> : 'Không có mã giao dịch'}
                  {e.reason && `. Lý do: ${e.reason}`}
                </p>
              )}
            </div>
            <p className="shrink-0 text-right text-sm text-muted-foreground">
              <span className="block tabular-nums">{fmtDateTime(e.at)}</span>
              {e.actorName}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
