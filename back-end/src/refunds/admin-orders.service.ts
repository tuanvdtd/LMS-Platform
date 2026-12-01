import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { AuditLogService } from '../admin/audit-log.service.js';
import { isGuid } from '../common/zod.pipe.js';
import { PrismaService } from '../infra/prisma.service.js';
import { issueBlock } from './refund-rules.js';
import type { AdminOrdersQuery, RefundRequestsQuery } from './refunds.schemas.js';

const PAGE_SIZE = 20;
const SHORT_CODE = /^#?([0-9a-f]{4,12})$/i;

type Pair = { userId: string; courseId: string };
const pairKey = (p: Pair) => `${p.userId}:${p.courseId}`;

@Injectable()
export class AdminOrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogService,
  ) {}

  async list(q: AdminOrdersQuery) {
    const where: Prisma.OrderWhereInput = q.status ? { status: q.status } : { paidAt: { not: null } };
    if (q.q) where.AND = [await this.match(q.q)];
    const [rows, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: {
          id: true,
          status: true,
          totalAmount: true,
          createdAt: true,
          paidAt: true,
          user: { select: { id: true, name: true, email: true } },
          items: { select: { course: { select: { title: true } }, refundRequest: { select: { status: true } } } },
        },
      }),
      this.prisma.order.count({ where }),
    ]);
    const items = rows.map(({ items: lines, ...o }) => ({
      ...o,
      courses: lines.map((l) => l.course.title),
      pendingRequests: lines.filter((l) => l.refundRequest?.status === 'pending').length,
    }));
    return { items, total, page: q.page, pageSize: PAGE_SIZE };
  }

  // Mã đơn hiển thị là 8 ký tự cuối của id; cột uuid không LIKE được qua Prisma nên tìm id bằng SQL.
  private async match(text: string): Promise<Prisma.OrderWhereInput> {
    if (isGuid(text)) return { id: text };
    const code = SHORT_CODE.exec(text)?.[1];
    if (code) {
      const rows = await this.prisma.$queryRaw<{ id: string }[]>`
        SELECT id FROM orders WHERE id::text LIKE ${`%${code.toLowerCase()}`} LIMIT 50`;
      if (rows.length) return { id: { in: rows.map((r) => r.id) } };
    }
    return { user: { OR: [{ email: { contains: text, mode: 'insensitive' } }, { name: { contains: text, mode: 'insensitive' } }] } };
  }

  async detail(id: string) {
    const order = isGuid(id)
      ? await this.prisma.order.findUnique({
          where: { id },
          select: {
            id: true,
            status: true,
            subtotalAmount: true,
            discountAmount: true,
            totalAmount: true,
            provider: true,
            providerPaymentIntentId: true,
            createdAt: true,
            paidAt: true,
            user: { select: { id: true, name: true, email: true, image: true } },
            items: {
              orderBy: { id: 'asc' },
              select: {
                id: true,
                listPriceAmount: true,
                unitPriceAmount: true,
                instructorEarnAmount: true,
                refundedAt: true,
                coupon: { select: { code: true } },
                course: { select: { id: true, title: true, slug: true } },
                instructor: { select: { id: true, name: true } },
                payout: { select: { id: true, period: true, status: true } },
                clawback: { select: { id: true, period: true } },
                refundRequest: {
                  select: { id: true, status: true, reason: true, note: true, rejectReason: true, createdAt: true, reviewedAt: true },
                },
              },
            },
            refunds: {
              orderBy: { createdAt: 'desc' },
              select: {
                id: true,
                orderItemId: true,
                amount: true,
                status: true,
                reason: true,
                failureReason: true,
                providerRefundId: true,
                createdAt: true,
                createdBy: { select: { name: true } },
              },
            },
          },
        })
      : null;
    if (!order) throw new NotFoundException();
    const userId = order.user.id;
    const [learning, priorRefunds, audit] = await Promise.all([
      this.learning(order.items.map((i) => ({ userId, courseId: i.course.id }))),
      this.prisma.orderItem.count({ where: { refundedAt: { not: null }, order: { userId, id: { not: order.id } } } }),
      this.audit.forTarget(order.id),
    ]);
    const { providerPaymentIntentId, refunds, ...rest } = order;
    return {
      ...rest,
      user: { ...order.user, priorRefunds },
      items: order.items.map(({ payout, ...i }) => {
        const active = refunds.filter((r) => r.orderItemId === i.id && r.status !== 'failed');
        const block = issueBlock({
          unitPriceAmount: i.unitPriceAmount,
          refundedAt: i.refundedAt,
          orderStatus: order.status,
          activeRefund: active.length > 0,
        });
        return {
          ...i,
          settlement: !payout ? ('unsettled' as const) : payout.status === 'paid' ? ('paid_out' as const) : ('in_payout' as const),
          payoutPeriod: payout?.period ?? null,
          ...learning(userId, i.course.id),
          canRefund: !block && !!providerPaymentIntentId,
          retryRefundId: active.find((r) => r.status === 'pending' && !r.providerRefundId)?.id ?? null,
        };
      }),
      refunds: refunds.map(({ providerRefundId, ...r }) => ({ ...r, reachedStripe: !!providerRefundId })),
      audit,
    };
  }

  async requests(q: RefundRequestsQuery) {
    const where: Prisma.RefundRequestWhereInput = { status: q.status };
    const [rows, total] = await Promise.all([
      this.prisma.refundRequest.findMany({
        where,
        orderBy: q.status === 'pending' ? { createdAt: 'asc' } : { reviewedAt: 'desc' },
        skip: (q.page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: {
          id: true,
          status: true,
          reason: true,
          note: true,
          rejectReason: true,
          createdAt: true,
          reviewedAt: true,
          user: { select: { id: true, name: true, email: true } },
          orderItem: {
            select: {
              id: true,
              unitPriceAmount: true,
              orderId: true,
              order: { select: { paidAt: true } },
              course: { select: { id: true, title: true } },
            },
          },
        },
      }),
      this.prisma.refundRequest.count({ where }),
    ]);
    const learning = await this.learning(rows.map((r) => ({ userId: r.user.id, courseId: r.orderItem.course.id })));
    const items = rows.map(({ orderItem: { order, ...item }, ...r }) => ({
      ...r,
      item: { ...item, paidAt: order.paidAt },
      ...learning(r.user.id, item.course.id),
    }));
    return { items, total, page: q.page, pageSize: PAGE_SIZE };
  }

  // % đã học và chứng chỉ của từng cặp học viên–khoá: thông tin để admin cân nhắc, không chặn.
  private async learning(pairs: Pair[]) {
    const or = pairs.map((p) => ({ userId: p.userId, courseId: p.courseId }));
    const [enrollments, certificates] = or.length
      ? await Promise.all([
          this.prisma.enrollment.findMany({ where: { OR: or }, select: { userId: true, courseId: true, progressPct: true } }),
          this.prisma.certificate.findMany({ where: { OR: or }, select: { userId: true, courseId: true, serialNo: true, revokedAt: true } }),
        ])
      : [[], []];
    const progress = new Map(enrollments.map((e) => [pairKey(e), Number(e.progressPct)]));
    const certs = new Map(certificates.map((c) => [pairKey(c), { serialNo: c.serialNo, revokedAt: c.revokedAt }]));
    return (userId: string, courseId: string) => {
      const k = pairKey({ userId, courseId });
      return { progressPct: progress.get(k) ?? null, certificate: certs.get(k) ?? null };
    };
  }
}
