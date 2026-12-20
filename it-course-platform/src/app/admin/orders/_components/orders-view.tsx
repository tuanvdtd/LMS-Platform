'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Inbox, Search, TriangleAlert } from 'lucide-react';
import { useKeyed } from '@/app/instructor/(dashboard)/analytics/_components/use-keyed';
import { AdminOrdersTableSkeleton } from '@/components/skeletons/admin-orders-skeleton';
import { ClientPagination } from '@/components/shared/client-pagination';
import { Button } from '@/components/ui/button';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { listAdminOrders, listRefundRequests } from '@/lib/api/refunds';
import { fullTime, timeAgo } from '@/lib/time-ago';
import { cn } from '@/lib/utils';
import { formatVnd } from '@/types/revenue';
import { refundReasonLabel, type OrderStatus, type RefundRequestStatus } from '@/types/refund';
import { REVIEW_LABEL, REVIEW_STATUSES, WaitingChip, fmtDate } from '../../_components/review-ui';
import { LearningCell, OrderStatusBadge, orderCode } from './order-ui';

type Tab = 'requests' | 'all';
type StatusFilter = 'any' | 'paid' | 'partially_refunded' | 'refunded';
const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'any', label: 'Tất cả' },
  { value: 'paid', label: 'Đã thanh toán' },
  { value: 'partially_refunded', label: 'Hoàn một phần' },
  { value: 'refunded', label: 'Đã hoàn tiền' },
];

const loadRequests = (key: string) => {
  const [status, page] = key.split('|');
  return listRefundRequests({ status: status as RefundRequestStatus, page: Number(page) });
};
const loadOrders = (key: string) => {
  const p = new URLSearchParams(key);
  const status = p.get('status');
  return listAdminOrders({
    q: p.get('q') || undefined,
    status: status && status !== 'any' ? (status as OrderStatus) : undefined,
    page: Number(p.get('page')) || 1,
  });
};

export function OrdersView() {
  const sp = useSearchParams();
  const router = useRouter();
  const tab: Tab = sp.get('tab') === 'all' ? 'all' : 'requests';

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold">Đơn hàng & hoàn tiền</h1>
        <p className="mt-1 max-w-[70ch] text-sm text-muted-foreground">
          Học viên gửi yêu cầu hoàn tiền trong 7 ngày kể từ lúc thanh toán. Khi hoàn tiền, quyền học và chứng chỉ bị thu hồi, doanh thu của giảng viên được khấu trừ.
        </p>
      </div>
      <section className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
        <Tabs value={tab} onValueChange={(v) => router.replace(v === 'all' ? '/admin/orders?tab=all' : '/admin/orders')}>
          <TabsList variant="line" aria-label="Chế độ xem">
            <TabsTrigger value="requests">Yêu cầu hoàn tiền</TabsTrigger>
            <TabsTrigger value="all">Tất cả đơn</TabsTrigger>
          </TabsList>
        </Tabs>
        {tab === 'requests' ? <RequestsPane /> : <AllOrdersPane />}
      </section>
    </div>
  );
}

function RequestsPane() {
  const sp = useSearchParams();
  const router = useRouter();
  const status = (REVIEW_STATUSES as string[]).includes(sp.get('status') ?? '') ? (sp.get('status') as RefundRequestStatus) : 'pending';
  const page = Math.max(1, Number(sp.get('page')) || 1);
  const { data, error, loading, reload } = useKeyed(`${status}|${page}`, loadRequests, { keepPrevious: true });
  const [now] = useState(() => Date.now());
  const go = (s: RefundRequestStatus, p: number) => router.replace(`/admin/orders?status=${s}&page=${p}`);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <div role="group" aria-label="Trạng thái yêu cầu" className="flex flex-wrap gap-2">
        {REVIEW_STATUSES.map((s) => (
          <Button key={s} size="sm" variant={s === status ? 'secondary' : 'outline'} aria-pressed={s === status} onClick={() => go(s, 1)}>
            {REVIEW_LABEL[s]}
            {s === status && data ? ` (${data.total})` : ''}
          </Button>
        ))}
      </div>
      {error ? (
        <LoadError onRetry={reload} />
      ) : !data ? (
        <AdminOrdersTableSkeleton />
      ) : data.items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Inbox />
            </EmptyMedia>
            <EmptyTitle>{status === 'pending' ? 'Không có yêu cầu nào đang chờ' : `Chưa có yêu cầu ${REVIEW_LABEL[status].toLowerCase()}`}</EmptyTitle>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className={cn(loading && 'opacity-60 transition-opacity')} aria-busy={loading}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Học viên · khoá</TableHead>
                  <TableHead>Lý do</TableHead>
                  <TableHead className="text-right">Số tiền</TableHead>
                  <TableHead>Đã học</TableHead>
                  <TableHead>{status === 'pending' ? 'Đã chờ' : 'Xử lý lúc'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((r) => {
                  const href = `/admin/orders/${r.item.orderId}`;
                  return (
                    <TableRow key={r.id} className="cursor-pointer" onClick={() => router.push(href)}>
                      <TableCell className="max-w-sm whitespace-normal">
                        <Link href={href} onClick={(e) => e.stopPropagation()} className="font-medium [overflow-wrap:anywhere] hover:text-primary hover:underline">
                          {r.item.course.title}
                        </Link>
                        <div className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
                          {r.user.name} · {r.user.email}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-56 whitespace-normal">{refundReasonLabel(r.reason)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatVnd(r.item.unitPriceAmount)}</TableCell>
                      <TableCell>
                        <LearningCell progressPct={r.progressPct} certificate={r.certificate} />
                      </TableCell>
                      <TableCell>
                        {status === 'pending' ? (
                          <WaitingChip since={r.createdAt} now={now} />
                        ) : (
                          <span title={r.reviewedAt ? fullTime(r.reviewedAt) : undefined}>{r.reviewedAt ? timeAgo(r.reviewedAt) : '—'}</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          {pages > 1 && (
            <div className="flex justify-end">
              <ClientPagination page={page} pageCount={pages} onPageChange={(p) => go(status, p)} />
            </div>
          )}
        </>
      )}
    </>
  );
}

function AllOrdersPane() {
  const sp = useSearchParams();
  const router = useRouter();
  const q = sp.get('q') ?? '';
  const raw = sp.get('status');
  const status: StatusFilter = STATUS_FILTERS.some((f) => f.value === raw) ? (raw as StatusFilter) : 'any';
  const page = Math.max(1, Number(sp.get('page')) || 1);
  const key = new URLSearchParams({ q, status, page: String(page) }).toString();
  const { data, error, loading, reload } = useKeyed(key, loadOrders, { keepPrevious: true });
  const [text, setText] = useState(q);
  const go = (next: Partial<{ q: string; status: StatusFilter; page: number }>) => {
    const f = { q, status, page, ...next };
    router.replace(`/admin/orders?${new URLSearchParams({ tab: 'all', q: f.q, status: f.status, page: String(f.page) })}`);
  };
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <form
          role="search"
          className="relative w-full sm:w-80"
          onSubmit={(e) => {
            e.preventDefault();
            go({ q: text.trim(), page: 1 });
          }}
        >
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Nhập mã đơn, email hoặc tên"
            aria-label="Tìm đơn theo mã đơn, email hoặc tên học viên"
            maxLength={200}
            className="pl-8"
          />
        </form>
        <div role="group" aria-label="Trạng thái đơn" className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => (
            <Button
              key={f.value}
              size="sm"
              variant={f.value === status ? 'secondary' : 'outline'}
              aria-pressed={f.value === status}
              onClick={() => go({ status: f.value, page: 1 })}
            >
              {f.label}
            </Button>
          ))}
        </div>
      </div>
      {error ? (
        <LoadError onRetry={reload} />
      ) : !data ? (
        <AdminOrdersTableSkeleton />
      ) : data.items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Inbox />
            </EmptyMedia>
            <EmptyTitle>Không có đơn nào khớp</EmptyTitle>
            {q && <EmptyDescription>Mã đơn là 8 ký tự cuối, ví dụ #1A2B3C4D.</EmptyDescription>}
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className={cn(loading && 'opacity-60 transition-opacity')} aria-busy={loading}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Đơn · học viên</TableHead>
                  <TableHead>Khoá học</TableHead>
                  <TableHead className="text-right">Tổng</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Thanh toán</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((o) => {
                  const href = `/admin/orders/${o.id}`;
                  return (
                    <TableRow key={o.id} className="cursor-pointer" onClick={() => router.push(href)}>
                      <TableCell>
                        <Link href={href} onClick={(e) => e.stopPropagation()} className="font-mono font-medium hover:text-primary hover:underline">
                          {orderCode(o.id)}
                        </Link>
                        <div className="text-xs text-muted-foreground [overflow-wrap:anywhere]">{o.user.email}</div>
                      </TableCell>
                      <TableCell className="max-w-sm whitespace-normal">
                        <span className="line-clamp-1">{o.courses[0]}</span>
                        {o.courses.length > 1 && <span className="text-xs text-muted-foreground">và {o.courses.length - 1} khoá khác</span>}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{formatVnd(o.totalAmount)}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <OrderStatusBadge status={o.status} />
                          {o.pendingRequests > 0 && (
                            <span className="rounded-full bg-warning-soft px-2 text-xs font-medium whitespace-nowrap text-warning">
                              {o.pendingRequests} yêu cầu chờ
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{fmtDate(o.paidAt)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          {pages > 1 && (
            <div className="flex justify-end">
              <ClientPagination page={page} pageCount={pages} onPageChange={(p) => go({ page: p })} />
            </div>
          )}
        </>
      )}
    </>
  );
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TriangleAlert />
        </EmptyMedia>
        <EmptyTitle>Không thể tải danh sách</EmptyTitle>
        <EmptyDescription>Vui lòng kiểm tra kết nối và thử lại.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" onClick={onRetry}>
          Thử lại
        </Button>
      </EmptyContent>
    </Empty>
  );
}
