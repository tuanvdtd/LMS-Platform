'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { useKeyed } from '@/app/instructor/(dashboard)/analytics/_components/use-keyed';
import { ClientPagination } from '@/components/shared/client-pagination';
import { AdminPayoutDetailSkeleton } from '@/components/skeletons/admin-payouts-skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getPayout } from '@/lib/api/admin';
import { fmtDate } from '@/lib/date';
import { formatPeriod, formatVnd, type AdminPayoutDetail } from '@/types/revenue';
import { LoadError, PayoutStatusBadge } from '../../_components/payout-ui';

const PAGE = 20;

function byCourse(items: AdminPayoutDetail['items']) {
  const map = new Map<string, { id: string; title: string; count: number; paid: number; earn: number }>();
  for (const i of items) {
    const c = map.get(i.course.id) ?? { ...i.course, count: 0, paid: 0, earn: 0 };
    c.count++;
    c.paid += i.unitPriceAmount;
    c.earn += i.instructorEarnAmount;
    map.set(i.course.id, c);
  }
  return [...map.values()].sort((a, b) => b.earn - a.earn);
}

export function PayoutDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: p, error, reload } = useKeyed(id, getPayout);
  const [page, setPage] = useState(1);

  if (error) return <LoadError title="Không thể tải khoản chi trả" onRetry={reload} />;
  if (!p) return <AdminPayoutDetailSkeleton />;

  const earned = p.items.reduce((n, i) => n + i.instructorEarnAmount, 0);
  const deducted = p.clawbacks.reduce((n, c) => n + c.instructorEarnAmount, 0);
  const pages = Math.max(1, Math.ceil(p.items.length / PAGE));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href={`/admin/payouts?period=${p.period}`} className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
          <ChevronLeft className="size-4" aria-hidden /> {formatPeriod(p.period)}
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold">{p.instructor.name}</h1>
          <PayoutStatusBadge status={p.status} />
        </div>
        <p className="text-sm text-muted-foreground">{p.instructor.email}</p>
      </div>

      <dl className="flex flex-wrap gap-x-12 gap-y-4 rounded-2xl border bg-card p-5">
        <Stat label="Doanh thu giảng viên" value={formatVnd(earned)} />
        <Stat label="Khấu trừ hoàn tiền" value={deducted ? `−${formatVnd(deducted)}` : formatVnd(0)} />
        <Stat label={p.status === 'paid' ? 'Đã chuyển' : 'Cần chuyển'} value={formatVnd(p.amount)} strong />
      </dl>

      <Section title="Theo khoá học">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="px-5">Khoá học</TableHead>
              <TableHead className="text-right">Lượt bán</TableHead>
              <TableHead className="text-right">Học viên trả</TableHead>
              <TableHead className="px-5 text-right">Giảng viên nhận</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {byCourse(p.items).map((c) => (
              <TableRow key={c.id}>
                <TableCell className="px-5 font-medium whitespace-normal">{c.title}</TableCell>
                <TableCell className="text-right tabular-nums">{c.count.toLocaleString('vi-VN')}</TableCell>
                <TableCell className="text-right tabular-nums">{formatVnd(c.paid)}</TableCell>
                <TableCell className="px-5 text-right font-semibold tabular-nums">{formatVnd(c.earn)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>

      {p.clawbacks.length > 0 && (
        <Section title={`Khấu trừ hoàn tiền (${p.clawbacks.length})`}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="px-5">Khoá học</TableHead>
                <TableHead>Ngày hoàn</TableHead>
                <TableHead className="px-5 text-right">Khấu trừ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {p.clawbacks.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="px-5 whitespace-normal">
                    <OrderLink orderId={c.orderId}>{c.course.title}</OrderLink>
                  </TableCell>
                  <TableCell className="tabular-nums">{fmtDate(c.refundedAt)}</TableCell>
                  <TableCell className="px-5 text-right tabular-nums">−{formatVnd(c.instructorEarnAmount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>
      )}

      <Section title={`Đơn hàng (${p.items.length.toLocaleString('vi-VN')})`}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="px-5">Khoá học</TableHead>
              <TableHead>Ngày mua</TableHead>
              <TableHead className="text-right">Học viên trả</TableHead>
              <TableHead className="px-5 text-right">Giảng viên nhận</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {p.items.slice((page - 1) * PAGE, page * PAGE).map((i) => (
              <TableRow key={i.id}>
                <TableCell className="px-5 whitespace-normal">
                  <OrderLink orderId={i.orderId}>{i.course.title}</OrderLink>
                </TableCell>
                <TableCell className="tabular-nums">{fmtDate(i.paidAt)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatVnd(i.unitPriceAmount)}</TableCell>
                <TableCell className="px-5 text-right tabular-nums">{formatVnd(i.instructorEarnAmount)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {pages > 1 && (
          <div className="flex justify-end border-t px-5 py-3">
            <ClientPagination page={page} pageCount={pages} onPageChange={setPage} />
          </div>
        )}
      </Section>
    </div>
  );
}

function Stat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={strong ? 'text-2xl font-extrabold tabular-nums' : 'text-lg font-semibold tabular-nums'}>{value}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border bg-card">
      <h2 className="border-b px-5 py-4 font-bold">{title}</h2>
      {children}
    </section>
  );
}

function OrderLink({ orderId, children }: { orderId: string; children: React.ReactNode }) {
  return (
    <Link href={`/admin/orders/${orderId}`} className="font-medium hover:text-primary hover:underline">
      {children}
    </Link>
  );
}
