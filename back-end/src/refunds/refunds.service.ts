import { BadGatewayException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, type Notification } from '@prisma/client';
import * as Sentry from '@sentry/nestjs';
import Stripe from 'stripe';
import { AuditLogService } from '../admin/audit-log.service.js';
import { StripeGateway } from '../checkout/stripe.gateway.js';
import { isGuid } from '../common/zod.pipe.js';
import { PrismaService } from '../infra/prisma.service.js';
import { recountStudents } from '../learn/enrollment.js';
import { MailService } from '../mail/mail.service.js';
import { NotificationsGateway } from '../notifications/notifications.gateway.js';
import { releaseFromPendingPayout } from '../revenue/release-payout.js';
import { issueBlock, orderStatusAfter, requestBlock, type RefundBlock } from './refund-rules.js';
import { REFUND_REASON_LABEL, type RefundRequestInput } from './refunds.schemas.js';

type Tx = Prisma.TransactionClient;

const TX = { maxWait: 10_000, timeout: 30_000 };
const BLOCK_MESSAGE: Record<RefundBlock, string> = {
  NOT_REFUNDABLE: 'Khoá học này không thể hoàn tiền',
  ALREADY_REFUNDED: 'Khoá này đã được hoàn tiền',
  REFUND_ALREADY_REQUESTED: 'Khoá này đã có yêu cầu hoàn tiền',
  REFUND_WINDOW_CLOSED: 'Đã quá 7 ngày kể từ lúc thanh toán',
  REFUND_IN_PROGRESS: 'Khoá này đang được hoàn tiền',
};
const blocked = (code: RefundBlock) => new ConflictException({ statusCode: 409, code, message: BLOCK_MESSAGE[code] });
const notFound = () => new NotFoundException();
const wrongState = (message: string) => new ConflictException({ statusCode: 409, code: 'WRONG_STATE', message });
const isUnique = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002';
const vnd = (n: number) => `${n.toLocaleString('vi-VN')} ₫`;

const ITEM_STATE = {
  id: true,
  orderId: true,
  unitPriceAmount: true,
  refundedAt: true,
  order: { select: { userId: true, status: true, paidAt: true, providerPaymentIntentId: true } },
  refundRequest: { select: { id: true, status: true } },
  refunds: { where: { status: { not: 'failed' } }, select: { id: true } },
} satisfies Prisma.OrderItemSelect;
type ItemState = Prisma.OrderItemGetPayload<{ select: typeof ITEM_STATE }>;

const stateOf = (i: ItemState) => ({
  unitPriceAmount: i.unitPriceAmount,
  refundedAt: i.refundedAt,
  orderStatus: i.order.status,
  paidAt: i.order.paidAt,
  hasRequest: !!i.refundRequest,
  activeRefund: i.refunds.length > 0,
});

@Injectable()
export class RefundsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stripe: StripeGateway,
    private readonly audit: AuditLogService,
    private readonly mail: MailService,
    private readonly notifications: NotificationsGateway,
  ) {}

  // ---- Học viên ----

  async request(userId: string, itemId: string, input: RefundRequestInput) {
    if (!isGuid(itemId)) throw notFound();
    const item = await this.prisma.orderItem.findUnique({ where: { id: itemId }, select: ITEM_STATE });
    if (!item || item.order.userId !== userId) throw notFound();
    const block = requestBlock(stateOf(item), new Date());
    if (block) throw blocked(block);
    try {
      return await this.prisma.refundRequest.create({
        data: { orderItemId: itemId, userId, reason: input.reason, note: input.note },
        select: { id: true, status: true, reason: true, rejectReason: true, createdAt: true },
      });
    } catch (e) {
      if (isUnique(e)) throw blocked('REFUND_ALREADY_REQUESTED');
      throw e;
    }
  }

  // ---- Admin ----

  async approve(requestId: string, actorId: string) {
    if (!isGuid(requestId)) throw notFound();
    const r = await this.prisma.refundRequest.findUnique({ where: { id: requestId }, select: { orderItemId: true, status: true, reason: true } });
    if (!r) throw notFound();
    if (r.status !== 'pending') throw wrongState('Yêu cầu này đã được xử lý');
    return this.issue(r.orderItemId, actorId, { reason: `Học viên yêu cầu: ${REFUND_REASON_LABEL[r.reason]}`, requestId });
  }

  // Hai pha: TX tạo refund pending (DB chặn hoàn trùng) → gọi Stripe với idempotency key = refund.id.
  async issue(itemId: string, actorId: string, opts: { reason: string; requestId?: string }) {
    if (!isGuid(itemId)) throw notFound();
    let refundId: string;
    try {
      refundId = await this.prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT 1 FROM order_items WHERE id = ${itemId}::uuid FOR UPDATE`;
        const item = await tx.orderItem.findUnique({ where: { id: itemId }, select: ITEM_STATE });
        if (!item) throw notFound();
        const block = issueBlock(stateOf(item));
        if (block) throw blocked(block);
        if (!item.order.providerPaymentIntentId) throw blocked('NOT_REFUNDABLE');
        // Hoàn chủ động khi học viên đang có yêu cầu chờ → coi như duyệt luôn yêu cầu đó.
        const requestId = opts.requestId ?? (item.refundRequest?.status === 'pending' ? item.refundRequest.id : undefined);
        if (requestId) {
          const { count } = await tx.refundRequest.updateMany({
            where: { id: requestId, orderItemId: itemId, status: 'pending' },
            data: { status: 'approved', reviewedById: actorId, reviewedAt: new Date() },
          });
          if (count === 0) throw wrongState('Yêu cầu này đã được xử lý');
        }
        const r = await tx.refund.create({
          data: {
            orderId: item.orderId,
            orderItemId: itemId,
            amount: item.unitPriceAmount,
            reason: opts.reason,
            requestId,
            createdById: actorId,
          },
          select: { id: true },
        });
        return r.id;
      }, TX);
    } catch (e) {
      if (isUnique(e)) throw blocked('REFUND_IN_PROGRESS');
      throw e;
    }
    return this.send(refundId, actorId);
  }

  // Chỉ refund chưa tới được Stripe (lỗi mạng); cùng idempotency key nên không thể hoàn hai lần.
  async retry(refundId: string, actorId: string) {
    if (!isGuid(refundId)) throw notFound();
    const r = await this.prisma.refund.findUnique({ where: { id: refundId }, select: { status: true, providerRefundId: true } });
    if (!r) throw notFound();
    if (r.status !== 'pending' || r.providerRefundId) throw wrongState('Lần hoàn này không cần thử lại');
    return this.send(refundId, actorId);
  }

  async reject(requestId: string, actorId: string, reason: string) {
    if (!isGuid(requestId)) throw notFound();
    const res = await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.refundRequest.updateMany({
        where: { id: requestId, status: 'pending' },
        data: { status: 'rejected', reviewedById: actorId, reviewedAt: new Date(), rejectReason: reason },
      });
      if (count === 0) {
        const exists = await tx.refundRequest.count({ where: { id: requestId } });
        throw exists ? wrongState('Yêu cầu này đã được xử lý') : notFound();
      }
      const r = await tx.refundRequest.findUniqueOrThrow({
        where: { id: requestId },
        select: {
          orderItemId: true,
          user: { select: { id: true, email: true } },
          orderItem: { select: { orderId: true, course: { select: { title: true } } } },
        },
      });
      const n = await tx.notification.create({
        data: {
          userId: r.user.id,
          type: 'refund',
          title: 'Yêu cầu hoàn tiền chưa được chấp nhận',
          body: `"${r.orderItem.course.title}": ${reason}`,
          link: '/orders',
          data: { orderItemId: r.orderItemId, requestId, approved: false },
        },
      });
      return { r, n };
    }, TX);
    this.notifications.push(res.n);
    void this.mail.sendRefundRejected(res.r.user.email, { courseTitle: res.r.orderItem.course.title, reason });
    await this.audit.record({
      actorId,
      action: 'refund_reject',
      targetId: res.r.orderItem.orderId,
      data: { orderItemId: res.r.orderItemId, requestId, reason },
    });
    return { id: requestId, status: 'rejected' as const };
  }

  // ---- Webhook ----

  async onStripeRefund(sr: Stripe.Refund) {
    const id = sr.metadata?.refundId;
    const r = await this.prisma.refund.findFirst({
      where: id && isGuid(id) ? { id } : { providerRefundId: sr.id },
      select: { id: true, status: true },
    });
    if (!r) {
      Sentry.captureMessage(`Stripe refund ${sr.id} không có trong hệ thống (tạo ngoài app?)`);
      return;
    }
    if (r.status === 'succeeded') {
      if (sr.status === 'failed' || sr.status === 'canceled') {
        Sentry.captureMessage(`Stripe refund ${sr.id} chuyển ${sr.status} sau khi đã thành công, cần xử lý tay`);
      }
      return;
    }
    if (r.status === 'failed') return;
    await this.settle(r.id, sr);
  }

  // ---- Nội bộ ----

  private async send(refundId: string, actorId: string) {
    const r = await this.prisma.refund.findUniqueOrThrow({
      where: { id: refundId },
      select: { id: true, amount: true, orderId: true, orderItemId: true, order: { select: { providerPaymentIntentId: true } } },
    });
    const log = (status: string) =>
      this.audit.record({
        actorId,
        action: 'refund_issue',
        targetId: r.orderId,
        data: { orderItemId: r.orderItemId, refundId: r.id, amount: r.amount, status },
      });
    let sr: Stripe.Refund;
    try {
      sr = await this.stripe.createRefund(
        {
          payment_intent: r.order.providerPaymentIntentId!,
          amount: r.amount,
          metadata: { refundId: r.id, orderId: r.orderId, orderItemId: r.orderItemId ?? '' },
        },
        r.id,
      );
    } catch (e) {
      Sentry.captureException(e);
      if (e instanceof Stripe.errors.StripeInvalidRequestError) {
        await this.fail(r.id, e.message);
        await log('failed');
        throw new BadGatewayException({ statusCode: 502, code: 'REFUND_FAILED', message: `Stripe từ chối hoàn tiền: ${e.message}` });
      }
      await log('pending');
      throw new BadGatewayException({
        statusCode: 502,
        code: 'REFUND_PENDING',
        message: 'Không thể kết nối Stripe. Yêu cầu hoàn tiền đã được lưu, vui lòng thử lại sau.',
      });
    }
    await this.settle(r.id, sr);
    const done = await this.prisma.refund.findUniqueOrThrow({
      where: { id: r.id },
      select: { id: true, status: true, amount: true, failureReason: true },
    });
    await log(done.status);
    return done;
  }

  private async settle(refundId: string, sr: Stripe.Refund) {
    if (sr.status === 'succeeded') return this.applySucceeded(refundId, sr.id);
    if (sr.status === 'failed' || sr.status === 'canceled') return this.fail(refundId, sr.failure_reason ?? sr.status, sr.id);
    await this.prisma.refund.updateMany({ where: { id: refundId, providerRefundId: null }, data: { providerRefundId: sr.id } });
  }

  // Idempotent: webhook và phản hồi đồng bộ có thể cùng tới.
  private async applySucceeded(refundId: string, providerRefundId: string) {
    const res = await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.refund.updateMany({
        where: { id: refundId, status: { not: 'succeeded' } },
        data: { status: 'succeeded', providerRefundId, failureReason: null },
      });
      if (count === 0) return null;
      return this.revoke(tx, refundId);
    }, TX);
    if (!res) return;
    res.notes.forEach((n) => this.notifications.push(n));
    void this.mail.sendRefundIssued(res.email, { courseTitle: res.courseTitle, amount: res.amount });
  }

  private async revoke(tx: Tx, refundId: string) {
    const now = new Date();
    const r = await tx.refund.findUniqueOrThrow({
      where: { id: refundId },
      select: { amount: true, orderId: true, orderItemId: true, order: { select: { userId: true, user: { select: { email: true } } } } },
    });
    const item = await tx.orderItem.update({
      where: { id: r.orderItemId! },
      data: { refundedAt: now },
      select: { id: true, courseId: true, instructorId: true, instructorEarnAmount: true, payoutId: true, course: { select: { title: true } } },
    });
    const released = await releaseFromPendingPayout(tx, item);
    const effect = released ? ' và đã được trừ khỏi khoản sắp chuyển' : item.payoutId ? ' và sẽ được trừ ở kỳ chi trả tới' : '';
    const siblings = await tx.orderItem.findMany({ where: { orderId: r.orderId }, select: { refundedAt: true } });
    await tx.order.update({ where: { id: r.orderId }, data: { status: orderStatusAfter(siblings) } });
    const userId = r.order.userId;
    await tx.enrollment.deleteMany({ where: { userId, courseId: item.courseId, orderId: r.orderId } });
    await recountStudents(tx, [item.courseId]);
    await tx.certificate.updateMany({
      where: { userId, courseId: item.courseId, revokedAt: null },
      data: { revokedAt: now, revokeReason: 'Khoá học đã được hoàn tiền' },
    });
    const title = item.course.title;
    const data = { orderItemId: r.orderItemId, refundId };
    const notes: Notification[] = [
      await tx.notification.create({
        data: {
          userId,
          type: 'refund',
          title: 'Đã hoàn tiền',
          body: `"${title}": ${vnd(r.amount)} đã được hoàn về phương thức thanh toán của bạn. Quyền học khoá này đã kết thúc.`,
          link: '/orders',
          data: { ...data, approved: true },
        },
      }),
      await tx.notification.create({
        data: {
          userId: item.instructorId,
          type: 'refund',
          title: 'Một khoá học vừa được hoàn tiền',
          body: `"${title}": khoản ${vnd(item.instructorEarnAmount)} của bạn từ đơn này không còn được tính${effect}.`,
          link: '/instructor/analytics/revenue',
          data,
        },
      }),
    ];
    return { notes, email: r.order.user.email, courseTitle: title, amount: r.amount };
  }

  // Bỏ liên kết yêu cầu và trả nó về hàng đợi để admin duyệt lại (tạo refund mới) hoặc từ chối.
  private async fail(refundId: string, reason: string, providerRefundId?: string) {
    await this.prisma.$transaction(async (tx) => {
      const r = await tx.refund.findUnique({ where: { id: refundId }, select: { status: true, requestId: true } });
      if (!r || r.status !== 'pending') return;
      await tx.refund.update({
        where: { id: refundId },
        data: { status: 'failed', failureReason: reason, providerRefundId, requestId: null },
      });
      if (r.requestId) {
        await tx.refundRequest.update({
          where: { id: r.requestId },
          data: { status: 'pending', reviewedById: null, reviewedAt: null },
        });
      }
    }, TX);
  }
}
