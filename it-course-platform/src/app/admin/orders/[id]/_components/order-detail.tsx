'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { FileX, RotateCcw, TriangleAlert } from 'lucide-react';
import { toast } from 'sonner';
import { AdminOrderDetailSkeleton } from '@/components/skeletons/admin-orders-skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { apiMessage } from '@/lib/api/checkout';
import { approveRefundRequest, getAdminOrder, refundOrderItem, rejectRefundRequest, retryRefund } from '@/lib/api/refunds';
import { cn } from '@/lib/utils';
import { formatVnd } from '@/types/revenue';
import { refundReasonLabel, type AdminOrderDetail, type AdminOrderItem } from '@/types/refund';
import { BackLink, fmtDateTime, Panel, RejectDialog, ReviewStatusBadge, Spinner } from '../../../_components/review-ui';
import { LearningCell, OrderStatusBadge, orderCode } from '../../_components/order-ui';

const BACK = '/admin/orders';
const REJECT_PRESETS = ['Đã học phần lớn khoá học', 'Đã nhận chứng chỉ của khoá', 'Nội dung khoá đúng như mô tả', 'Không thấy giao dịch trùng'];
const REFUND_PRESETS = ['Khoá bị gỡ vì vi phạm', 'Học viên bị trừ tiền trùng', 'Lỗi kỹ thuật khiến học viên không vào học được'];
const AUDIT_LABEL: Record<string, string> = { refund_issue: 'Hoàn tiền', refund_reject: 'Từ chối hoàn tiền' };
const AUDIT_STATUS: Record<string, { label: string; tone: string }> = {
  succeeded: { label: 'Thành công', tone: 'bg-success-soft text-success' },
  pending: { label: 'Chờ Stripe', tone: 'bg-warning-soft text-warning' },
  failed: { label: 'Thất bại', tone: 'bg-danger-soft text-danger' },
};

type Action = { kind: 'approve' | 'refund' | 'reject'; item: AdminOrderItem };

// Hậu quả với giảng viên tuỳ khoản tiền đã vào kỳ chi trả hay chưa.
function earnNote(i: AdminOrderItem) {
  const earn = formatVnd(i.instructorEarnAmount);
  if (i.settlement === 'unsettled') return `Khoản ${earn} của giảng viên chưa chốt kỳ, sẽ không được tính.`;
  if (i.settlement === 'in_payout') return `Khoản ${earn} đang chờ trả trong kỳ ${i.payoutPeriod}, sẽ được trừ ngay khỏi khoản này.`;
  return `Khoản ${earn} đã trả cho giảng viên ở kỳ ${i.payoutPeriod}, sẽ bị trừ ở lần chốt kỳ tới.`;
}

export function OrderDetail({ id }: { id: string }) {
  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [loadError, setLoadError] = useState<'notFound' | 'failed' | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [action, setAction] = useState<Action | null>(null);
  const [busy, setBusy] = useState(false);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let stale = false;
    getAdminOrder(id).then(
      (d) => {
        if (!stale) {
          setOrder(d);
          setLoadError(null);
        }
      },
      (e) => {
        if (!stale) setLoadError(axios.isAxiosError(e) && e.response?.status === 404 ? 'notFound' : 'failed');
      },
    );
    return () => {
      stale = true;
    };
  }, [id, reloadKey]);

  async function run(fn: () => Promise<{ status?: string } | unknown>, done: string) {
    setBusy(true);
    try {
      const r = (await fn()) as { status?: string } | undefined;
      if (r?.status === 'pending') toast.info('Stripe đang xử lý lần hoàn này, trạng thái sẽ tự cập nhật khi Stripe xác nhận.');
      else if (r?.status === 'failed') toast.error('Stripe không thể hoàn khoản tiền này. Xem lý do trong lịch sử hoàn tiền.');
      else toast.success(done);
      setAction(null);
    } catch (e) {
      toast.error(apiMessage(e));
      setAction(null);
    } finally {
      setBusy(false);
      reload();
    }
  }

  if (loadError) {
    return (
      <div className="flex flex-col gap-4">
        <BackLink href={BACK}>Đơn hàng</BackLink>
        <div className="rounded-2xl border bg-card p-5">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">{loadError === 'notFound' ? <FileX /> : <TriangleAlert />}</EmptyMedia>
              <EmptyTitle>{loadError === 'notFound' ? 'Không tìm thấy đơn hàng' : 'Không thể tải đơn hàng'}</EmptyTitle>
              {loadError === 'failed' && <EmptyDescription>Vui lòng kiểm tra kết nối và thử lại.</EmptyDescription>}
            </EmptyHeader>
            {loadError === 'failed' && (
              <EmptyContent>
                <Button variant="outline" onClick={reload}>
                  Thử lại
                </Button>
              </EmptyContent>
            )}
          </Empty>
        </div>
      </div>
    );
  }
  if (!order) return <AdminOrderDetailSkeleton />;

  const titleOf = (itemId: string | null) => order.items.find((i) => i.id === itemId)?.course.title ?? 'Cả đơn';
  const a = action?.item;

  return (
    <div className="flex flex-col gap-6">
      <BackLink href={BACK}>Đơn hàng</BackLink>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-mono text-2xl font-extrabold">{orderCode(order.id)}</h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="text-sm text-muted-foreground">
          Thanh toán {fmtDateTime(order.paidAt)} · {order.provider === 'vnpay' ? 'VNPay' : 'Thẻ qua Stripe'} · mã đầy đủ{' '}
          <span className="font-mono">{order.id}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Panel title="Khoá trong đơn" meta={`${order.items.length} khoá`}>
          <ul className="flex flex-col divide-y">
            {order.items.map((i) => (
              <ItemRow key={i.id} item={i} busy={busy} onAction={(kind) => setAction({ kind, item: i })} onRetry={(rid) => run(() => retryRefund(rid), 'Đã hoàn tiền')} />
            ))}
          </ul>
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel title="Học viên">
            <div className="flex flex-col gap-1 text-sm">
              <Link href={`/admin/users/${order.user.id}`} className="font-medium text-foreground hover:text-primary hover:underline">
                {order.user.name}
              </Link>
              <span className="text-muted-foreground [overflow-wrap:anywhere]">{order.user.email}</span>
              <span className={cn('mt-1', order.user.priorRefunds > 0 ? 'font-medium text-warning' : 'text-muted-foreground')}>
                {order.user.priorRefunds > 0 ? `Đã được hoàn ${order.user.priorRefunds} khoá ở đơn khác` : 'Chưa từng được hoàn tiền ở đơn khác'}
              </span>
            </div>
          </Panel>
          <Panel title="Thanh toán">
            <dl className="flex flex-col gap-1.5 text-sm tabular-nums">
              <Row label="Giá gốc" value={formatVnd(order.subtotalAmount)} />
              {order.discountAmount > 0 && <Row label="Giảm giá" value={`−${formatVnd(order.discountAmount)}`} />}
              <Row label="Học viên trả" value={formatVnd(order.totalAmount)} strong />
              {order.refunds.some((r) => r.status === 'succeeded') && (
                <Row
                  label="Đã hoàn"
                  value={`−${formatVnd(order.refunds.filter((r) => r.status === 'succeeded').reduce((s, r) => s + r.amount, 0))}`}
                />
              )}
            </dl>
          </Panel>
          <Panel title="Lịch sử hoàn tiền">
            {order.refunds.length === 0 ? (
              <p className="text-sm text-muted-foreground">Chưa có lần hoàn nào.</p>
            ) : (
              <ol className="flex flex-col gap-3 text-sm">
                {order.refunds.map((r) => (
                  <li key={r.id} className="flex flex-col gap-0.5">
                    <span className="font-medium text-foreground">
                      {formatVnd(r.amount)} · {titleOf(r.orderItemId)}
                    </span>
                    <span
                      className={cn(
                        'text-xs font-medium',
                        r.status === 'succeeded' ? 'text-success' : r.status === 'failed' ? 'text-danger' : 'text-warning',
                      )}
                    >
                      {r.status === 'succeeded'
                        ? 'Thành công'
                        : r.status === 'failed'
                          ? `Thất bại${r.failureReason ? `: ${r.failureReason}` : ''}`
                          : r.reachedStripe
                            ? 'Chờ Stripe xác nhận'
                            : 'Chưa tới được Stripe'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {fmtDateTime(r.createdAt)}
                      {r.createdBy && ` · ${r.createdBy.name}`}
                      {r.reason && ` · ${r.reason}`}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
          {order.audit.length > 0 && (
            <Panel title="Nhật ký">
              <ol className="flex flex-col gap-2 text-sm">
                {order.audit.map((l) => (
                  <li key={l.id} className="flex flex-col gap-0.5">
                    <span className="flex flex-wrap items-center gap-2 font-medium text-foreground">
                      {AUDIT_LABEL[l.action] ?? l.action}
                      {l.action === 'refund_issue' && typeof l.data.status === 'string' && AUDIT_STATUS[l.data.status] && (
                        <Badge className={cn('font-semibold', AUDIT_STATUS[l.data.status].tone)}>{AUDIT_STATUS[l.data.status].label}</Badge>
                      )}
                      {typeof l.data.amount === 'number' && <span className="font-normal tabular-nums">{formatVnd(l.data.amount)}</span>}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {fmtDateTime(l.createdAt)} · {l.actorName ?? 'Không rõ'}
                    </span>
                  </li>
                ))}
              </ol>
            </Panel>
          )}
        </div>
      </div>

      <AlertDialog open={action?.kind === 'approve'} onOpenChange={(o) => !busy && !o && setAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hoàn {a && formatVnd(a.unitPriceAmount)} cho “{a?.course.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              Stripe hoàn tiền về phương thức thanh toán của học viên. Học viên mất quyền học khoá này
              {a?.certificate && !a.certificate.revokedAt ? ' và chứng chỉ của khoá bị thu hồi' : ''}. {a && earnNote(a)} Không hoàn tác
              được.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Huỷ</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={() => a?.refundRequest && run(() => approveRefundRequest(a.refundRequest!.id), 'Đã hoàn tiền cho học viên')}
            >
              {busy && <Spinner />}
              Duyệt và hoàn tiền
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <RejectDialog
        key={`reject-${a?.id}`}
        open={action?.kind === 'reject'}
        onOpenChange={(o) => !o && setAction(null)}
        title="Từ chối yêu cầu hoàn tiền"
        description={`Học viên nhận được lý do qua thông báo và email, vẫn tiếp tục học khoá “${a?.course.title ?? ''}” và không thể gửi lại yêu cầu.`}
        presets={REJECT_PRESETS}
        max={500}
        busy={busy}
        placeholder="Học viên sẽ đọc lý do này."
        onConfirm={(reason) => a?.refundRequest && run(() => rejectRefundRequest(a.refundRequest!.id, reason), 'Đã từ chối yêu cầu')}
      />

      <RejectDialog
        key={`refund-${a?.id}`}
        open={action?.kind === 'refund'}
        onOpenChange={(o) => !o && setAction(null)}
        title={`Hoàn ${a ? formatVnd(a.unitPriceAmount) : ''} cho “${a?.course.title ?? ''}”`}
        description={`Học viên mất quyền học khoá này${a?.certificate && !a.certificate.revokedAt ? ', chứng chỉ bị thu hồi' : ''}. ${a ? earnNote(a) : ''} Không thể hoàn tác.`}
        presets={REFUND_PRESETS}
        max={500}
        busy={busy}
        reasonLabel="Lý do hoàn tiền"
        placeholder="Ghi vào lịch sử hoàn tiền và nhật ký."
        confirmLabel="Hoàn tiền"
        onConfirm={(reason) => a && run(() => refundOrderItem(a.id, reason), 'Đã hoàn tiền cho học viên')}
      />
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn('text-right text-foreground', strong && 'font-semibold')}>{value}</dd>
    </div>
  );
}

const SETTLEMENT_LABEL = { unsettled: 'Chưa chốt kỳ', in_payout: 'Đã vào kỳ, chờ trả', paid_out: 'Đã trả giảng viên' } as const;

function ItemRow({
  item: i,
  busy,
  onAction,
  onRetry,
}: {
  item: AdminOrderItem;
  busy: boolean;
  onAction: (kind: Action['kind']) => void;
  onRetry: (refundId: string) => void;
}) {
  const req = i.refundRequest;
  const pendingReq = req?.status === 'pending';
  return (
    <li id={`item-${i.id}`} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <Link href={`/course/${i.course.slug}`} className="font-semibold text-foreground [overflow-wrap:anywhere] hover:text-primary hover:underline">
            {i.course.title}
          </Link>
          <p className="text-sm text-muted-foreground">Giảng viên {i.instructor.name}</p>
        </div>
        <p className="text-right tabular-nums">
          <span className={cn('block font-semibold', i.refundedAt ? 'text-muted-foreground line-through' : 'text-foreground')}>
            {formatVnd(i.unitPriceAmount)}
          </span>
          {i.coupon && <span className="text-xs text-muted-foreground">mã {i.coupon.code} · gốc {formatVnd(i.listPriceAmount)}</span>}
        </p>
      </div>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs text-muted-foreground">Đã học</dt>
          <dd>
            <LearningCell progressPct={i.progressPct} certificate={i.certificate} />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Giảng viên nhận</dt>
          <dd className="tabular-nums">{formatVnd(i.instructorEarnAmount)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Chi trả</dt>
          <dd>
            {SETTLEMENT_LABEL[i.settlement]}
            {i.payoutPeriod && ` · kỳ ${i.payoutPeriod}`}
            {i.clawback && <span className="block text-xs text-muted-foreground">Đã trừ ở kỳ {i.clawback.period}</span>}
          </dd>
        </div>
      </dl>

      {req && (
        <div className="flex flex-col gap-1 rounded-lg bg-muted/50 p-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-foreground">Yêu cầu hoàn tiền</span>
            <ReviewStatusBadge status={req.status} />
            <span className="text-xs text-muted-foreground">{fmtDateTime(req.createdAt)}</span>
          </div>
          <p className="text-foreground">{refundReasonLabel(req.reason)}</p>
          {req.note && <p className="whitespace-pre-line text-muted-foreground [overflow-wrap:anywhere]">“{req.note}”</p>}
          {req.rejectReason && <p className="text-muted-foreground">Lý do từ chối: {req.rejectReason}</p>}
        </div>
      )}

      {i.refundedAt ? (
        <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">
          <RotateCcw className="size-3.5" aria-hidden /> Đã hoàn {formatVnd(i.unitPriceAmount)} · {fmtDateTime(i.refundedAt)}
        </p>
      ) : (
        (i.canRefund || i.retryRefundId) && (
          <div className="flex flex-wrap gap-2">
            {i.retryRefundId ? (
              <Button size="sm" disabled={busy} onClick={() => onRetry(i.retryRefundId!)}>
                Thử lại hoàn tiền
              </Button>
            ) : pendingReq ? (
              <>
                <Button size="sm" disabled={busy} onClick={() => onAction('approve')}>
                  Duyệt và hoàn tiền
                </Button>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => onAction('reject')}>
                  Từ chối
                </Button>
              </>
            ) : (
              <Button size="sm" variant="outline" disabled={busy} onClick={() => onAction('refund')}>
                Hoàn tiền khoá này
              </Button>
            )}
          </div>
        )
      )}
    </li>
  );
}
