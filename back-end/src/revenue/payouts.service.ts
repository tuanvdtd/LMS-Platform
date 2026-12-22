import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuditLogService } from '../admin/audit-log.service.js';
import { isGuid, validationError } from '../common/zod.pipe.js';
import { PrismaService } from '../infra/prisma.service.js';
import { TX_OPTIONS } from '../instructor-courses/instructor-courses.service.js';
import { NotificationsGateway } from '../notifications/notifications.gateway.js';
import { normalizeAccountName, transferCode, vietQrUrl } from './bank.js';
import { payoutNet } from './payout-net.js';
import { closableAt, isClosable, openPeriods, periodEnd } from './period.js';
import { clawbackItems, earnedItems, PAID_STATUSES, PAYOUT_MIN_VND } from './revenue.service.js';
import type { AdminPayoutsQuery, MarkPaidInput } from './revenue.schemas.js';

const PAGE_SIZE = 20;
// Chỉ riêng chốt kỳ dùng Serializable. KHÔNG sửa TX_OPTIONS dùng chung.
// ponytail: 3 câu ghi/giảng viên trong 1 tx 30s; vài chục giảng viên trên DB ở xa thì gom ghi theo lô hoặc nâng timeout (P2028 hiện ra 500).
const CLOSE_TX = { ...TX_OPTIONS, timeout: 30_000, isolationLevel: Prisma.TransactionIsolationLevel.Serializable };

const BANK = { bankBin: true, bankAccountNo: true, bankAccountName: true } as const;
const vnd = (n: number) => `${n.toLocaleString('vi-VN')} ₫`;
const monthLabel = (period: string) => `tháng ${Number(period.slice(5))}/${period.slice(0, 4)}`;

export type PlanOutcome = 'create' | 'update' | 'below_min' | 'no_bank' | 'already_paid';

@Injectable()
export class PayoutsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogService,
    private readonly notifications: NotificationsGateway,
  ) {}

  // ---- Kỳ ----

  async periods() {
    const [closed, sums] = await Promise.all([
      this.prisma.payoutPeriod.findMany({
        orderBy: { period: 'desc' },
        select: { period: true, closedAt: true, closedBy: { select: { name: true } } },
      }),
      this.prisma.payout.groupBy({ by: ['period', 'status'], _sum: { amount: true }, _count: { _all: true } }),
    ]);
    const row = (period: string, c?: (typeof closed)[number]) => {
      const of = (status: 'pending' | 'paid') => sums.find((s) => s.period === period && s.status === status);
      return {
        period,
        closableAt: closableAt(period),
        closable: isClosable(period),
        closedAt: c?.closedAt ?? null,
        closedByName: c?.closedBy?.name ?? null,
        pendingCount: of('pending')?._count._all ?? 0,
        pendingAmount: of('pending')?._sum.amount ?? 0,
        paidCount: of('paid')?._count._all ?? 0,
        paidAmount: of('paid')?._sum.amount ?? 0,
      };
    };
    return { items: [...openPeriods(closed[0]?.period ?? null).map((p) => row(p)), ...closed.map((c) => row(c.period, c))] };
  }

  // Kết quả nếu chốt ngay lúc này. Dùng chung phép tính với closeInTx nên số xem trước khớp số chốt.
  async preview(period: string) {
    const lines = await this.plan(this.prisma, period);
    const users = await this.prisma.user.findMany({
      where: { id: { in: lines.map((l) => l.instructorId) } },
      select: { id: true, name: true, email: true },
    });
    const byId = new Map(users.map((u) => [u.id, u]));
    return {
      period,
      minAmount: PAYOUT_MIN_VND,
      lines: lines
        .map(({ instructorId, ...l }) => ({ ...l, instructor: byId.get(instructorId)! }))
        .sort((a, b) => b.net - a.net),
    };
  }

  async closedPeriod(period: string) {
    const [head, payouts] = await Promise.all([
      this.prisma.payoutPeriod.findUnique({
        where: { period },
        select: { closedAt: true, closedBy: { select: { name: true } } },
      }),
      this.prisma.payout.findMany({
        where: { period },
        orderBy: [{ amount: 'desc' }, { id: 'asc' }],
        select: {
          id: true,
          period: true,
          amount: true,
          status: true,
          ...BANK,
          bankChangedAt: true,
          bankTxnRef: true,
          paidAt: true,
          paidBy: { select: { name: true } },
          instructor: { select: { id: true, name: true, email: true, application: { select: { identityName: true } } } },
        },
      }),
    ]);
    if (!head) throw new NotFoundException();
    const audits = await this.prisma.auditLog.findMany({
      where: { targetId: { in: payouts.map((p) => p.id) }, action: { in: ['payout_paid', 'payout_reopen'] } },
      orderBy: { createdAt: 'desc' },
      select: { id: true, action: true, targetId: true, data: true, createdAt: true, actor: { select: { name: true } } },
    });
    const nameOf = new Map(payouts.map((p) => [p.id, p.instructor.name]));
    const logged = new Set(audits.filter((a) => a.action === 'payout_paid').map((a) => a.targetId));
    const log = [
      ...audits.map((a) => {
        const d = a.data as { amount?: number; bankTxnRef?: string; reason?: string };
        return {
          id: a.id,
          kind: a.action === 'payout_paid' ? ('paid' as const) : ('reopen' as const),
          at: a.createdAt,
          actorName: a.actor?.name ?? null,
          instructorName: nameOf.get(a.targetId) ?? null,
          amount: d.amount ?? null,
          bankTxnRef: d.bankTxnRef ?? null,
          reason: d.reason ?? null,
        };
      }),
      // Khoản trả trước khi có nhật ký chi trả.
      ...payouts
        .filter((p) => p.status === 'paid' && !logged.has(p.id))
        .map((p) => ({
          id: p.id,
          kind: 'paid' as const,
          at: p.paidAt!,
          actorName: p.paidBy?.name ?? null,
          instructorName: p.instructor.name,
          amount: p.amount,
          bankTxnRef: p.bankTxnRef,
          reason: null,
        })),
      {
        id: `close-${period}`,
        kind: 'close' as const,
        at: head.closedAt,
        actorName: head.closedBy?.name ?? null,
        instructorName: null,
        amount: null,
        bankTxnRef: null,
        reason: null,
      },
    ].sort((a, b) => b.at.getTime() - a.at.getTime());
    return {
      period,
      closedAt: head.closedAt,
      closedByName: head.closedBy?.name ?? null,
      payouts: payouts.map(({ instructor: { application, ...instructor }, paidBy, ...p }) => ({
        ...p,
        instructor,
        paidByName: paidBy?.name ?? null,
        identityName: application?.identityName ?? null,
        nameMatches: application?.identityName ? normalizeAccountName(application.identityName) === p.bankAccountName : null,
        code: transferCode(p),
        qrUrl: p.status === 'pending' ? vietQrUrl({ ...p, code: transferCode(p) }) : null,
      })),
      log,
    };
  }

  // ---- Khoản chi trả ----

  async list(q: AdminPayoutsQuery) {
    const where: Prisma.PayoutWhereInput = { status: q.status, period: q.period };
    const [items, total] = await Promise.all([
      this.prisma.payout.findMany({
        where,
        orderBy: [{ period: 'desc' }, { createdAt: 'desc' }],
        skip: (q.page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: {
          id: true,
          period: true,
          amount: true,
          status: true,
          paidAt: true,
          instructor: { select: { id: true, name: true, email: true } },
        },
      }),
      this.prisma.payout.count({ where }),
    ]);
    return { items, total, page: q.page, pageSize: PAGE_SIZE };
  }

  async detail(id: string) {
    const payout = isGuid(id)
      ? await this.prisma.payout.findUnique({
          where: { id },
          include: {
            instructor: { select: { id: true, name: true, email: true } },
            items: {
              orderBy: { order: { paidAt: 'asc' } },
              select: {
                id: true,
                orderId: true,
                unitPriceAmount: true,
                instructorEarnAmount: true,
                course: { select: { id: true, title: true } },
                order: { select: { paidAt: true } },
              },
            },
            clawbacks: {
              orderBy: { refundedAt: 'asc' },
              select: { id: true, orderId: true, instructorEarnAmount: true, refundedAt: true, course: { select: { id: true, title: true } } },
            },
          },
        })
      : null;
    if (!payout) throw new NotFoundException();
    const { items, ...rest } = payout;
    const code = transferCode(payout);
    return {
      ...rest,
      code,
      items: items.map(({ order, ...i }) => ({ ...i, paidAt: order.paidAt })),
      qrUrl: payout.status === 'pending' ? vietQrUrl({ ...payout, code }) : null,
    };
  }

  // Một câu UPDATE có điều kiện → bấm 2 lần / 2 admin cùng bấm chỉ một lần thành công.
  async markPaid(id: string, adminId: string, { bankTxnRef, ...seen }: MarkPaidInput) {
    if (!isGuid(id)) throw new NotFoundException();
    const note = await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.payout.updateMany({
        where: { id, status: 'pending', ...seen },
        data: { status: 'paid', paidAt: new Date(), paidById: adminId, bankTxnRef },
      });
      const p = await tx.payout.findUnique({ where: { id }, select: { status: true, instructorId: true, period: true } });
      if (!p) throw new NotFoundException();
      if (count === 0) {
        throw p.status === 'paid'
          ? new ConflictException({ statusCode: 409, code: 'PAYOUT_ALREADY_PAID', message: 'Khoản này đã được ghi nhận trả trước đó' })
          : new ConflictException({ statusCode: 409, code: 'PAYOUT_CHANGED', message: 'Số tiền hoặc tài khoản nhận vừa thay đổi' });
      }
      return tx.notification.create({
        data: {
          userId: p.instructorId,
          type: 'payout',
          title: `Đã chuyển doanh thu ${monthLabel(p.period)}`,
          body: `${vnd(seen.amount)} đã được chuyển vào tài khoản nhận tiền của bạn. Mã giao dịch: ${bankTxnRef}.`,
          link: '/instructor/analytics/revenue',
          data: { payoutId: id, paid: true },
        },
      });
    }, TX_OPTIONS);
    this.notifications.push(note); // sau commit
    await this.audit.record({ actorId: adminId, action: 'payout_paid', targetId: id, data: { amount: seen.amount, bankTxnRef } });
    return this.detail(id);
  }

  // Ngân hàng trả lại tiền hoặc admin ghi nhận nhầm: đưa khoản về chờ trả, theo tài khoản hiện tại của giảng viên.
  async reopen(id: string, adminId: string, reason: string) {
    if (!isGuid(id)) throw new NotFoundException();
    const { note, old } = await this.prisma.$transaction(async (tx) => {
      const old = await tx.payout.findUnique({ where: { id } });
      if (!old) throw new NotFoundException();
      const bank = await tx.instructorProfile.findUnique({ where: { userId: old.instructorId }, select: BANK });
      const { bankBin, bankAccountNo, bankAccountName } = bank ?? {};
      const moved =
        bankBin && bankAccountNo && bankAccountName && (bankBin !== old.bankBin || bankAccountNo !== old.bankAccountNo)
          ? { bankBin, bankAccountNo, bankAccountName, bankChangedAt: new Date() }
          : {};
      const { count } = await tx.payout.updateMany({
        where: { id, status: 'paid' },
        data: { status: 'pending', paidAt: null, paidById: null, bankTxnRef: null, ...moved },
      });
      if (count === 0) {
        throw new ConflictException({ statusCode: 409, code: 'PAYOUT_NOT_PAID', message: 'Khoản này đang chờ trả' });
      }
      const note = await tx.notification.create({
        data: {
          userId: old.instructorId,
          type: 'payout',
          title: `Doanh thu ${monthLabel(old.period)} sẽ được chuyển lại`,
          body: `Khoản ${vnd(old.amount)} chưa chuyển thành công. Vui lòng kiểm tra tài khoản nhận tiền của bạn.`,
          link: '/instructor/payout',
          data: { payoutId: id, paid: false },
        },
      });
      return { note, old };
    }, TX_OPTIONS);
    this.notifications.push(note);
    await this.audit.record({
      actorId: adminId,
      action: 'payout_reopen',
      targetId: id,
      data: { amount: old.amount, bankTxnRef: old.bankTxnRef, reason },
    });
    return this.detail(id);
  }

  // ---- Chốt kỳ ----

  async closePeriod(period: string, adminId: string) {
    if (!isClosable(period)) {
      throw validationError([{ path: ['period'], message: 'Chỉ có thể chốt kỳ từ ngày 8 tháng sau' }]);
    }
    // Retry bọc NGOÀI transaction: lỗi serialize / trùng unique khi 2 lần chốt chạy song song.
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.prisma.$transaction((tx) => this.closeInTx(tx, period, adminId), CLOSE_TX);
      } catch (e) {
        const retryable =
          e instanceof Prisma.PrismaClientKnownRequestError && (e.code === 'P2034' || e.code === 'P2002');
        if (!retryable) throw e;
        if (attempt >= 1) {
          throw new ConflictException({ statusCode: 409, code: 'PERIOD_CLOSING', message: 'Kỳ doanh thu đang được chốt, vui lòng thử lại sau' });
        }
      }
    }
  }

  private scope(period: string) {
    const end = periodEnd(period);
    const order = { status: { in: PAID_STATUSES }, paidAt: { lt: end } };
    return {
      // Khoá đang có yêu cầu hoàn hoặc đang hoàn thì để lại, xử lý xong mới tính.
      due: earnedItems({
        payoutId: null,
        order,
        refundRequest: { isNot: { status: 'pending' } },
        refunds: { none: { status: 'pending' } },
      }),
      held: earnedItems({
        payoutId: null,
        order,
        OR: [{ refundRequest: { is: { status: 'pending' } } }, { refunds: { some: { status: 'pending' } } }],
      }),
      back: clawbackItems({ refundedAt: { lt: end } }),
    };
  }

  private async plan(db: Prisma.TransactionClient, period: string) {
    const { due, held, back } = this.scope(period);
    const sumBy = async (where: Prisma.OrderItemWhereInput) => {
      const rows = await db.orderItem.groupBy({ by: ['instructorId'], where, _sum: { instructorEarnAmount: true } });
      return new Map(rows.map((r) => [r.instructorId, r._sum.instructorEarnAmount ?? 0]));
    };
    const [earned, onHold, owed] = await Promise.all([sumBy(due), sumBy(held), sumBy(back)]);
    const ids = [...new Set([...earned.keys(), ...onHold.keys(), ...owed.keys()])];
    const [profiles, existing] = await Promise.all([
      db.instructorProfile.findMany({ where: { userId: { in: ids } }, select: { userId: true, ...BANK } }),
      db.payout.findMany({ where: { period, instructorId: { in: ids } }, select: { id: true, instructorId: true, status: true } }),
    ]);
    return ids.map((instructorId) => {
      const gross = earned.get(instructorId) ?? 0;
      const clawback = owed.get(instructorId) ?? 0;
      const payout = existing.find((p) => p.instructorId === instructorId);
      const hasBank = !!profiles.find((p) => p.userId === instructorId)?.bankBin;
      let outcome: PlanOutcome;
      if (payoutNet(gross, clawback, PAYOUT_MIN_VND) === null) outcome = 'below_min';
      else if (payout) outcome = payout.status === 'paid' ? 'already_paid' : 'update';
      else outcome = hasBank ? 'create' : 'no_bank';
      return { instructorId, earned: gross, clawback, held: onHold.get(instructorId) ?? 0, net: gross - clawback, outcome };
    });
  }

  private async closeInTx(tx: Prisma.TransactionClient, period: string, adminId: string) {
    const { due, back } = this.scope(period);
    const lines = await this.plan(tx, period);
    const count = (o: PlanOutcome) => lines.filter((l) => l.outcome === o).length;

    for (const { instructorId, net, outcome } of lines) {
      if (outcome !== 'create' && outcome !== 'update') continue;
      const key = { instructorId_period: { instructorId, period } };
      let payoutId: string;
      if (outcome === 'update') {
        ({ id: payoutId } = await tx.payout.update({ where: key, data: { amount: { increment: net } }, select: { id: true } }));
      } else {
        const bank = await tx.instructorProfile.findUniqueOrThrow({ where: { userId: instructorId }, select: BANK });
        ({ id: payoutId } = await tx.payout.create({
          data: {
            instructorId,
            period,
            amount: net,
            bankBin: bank.bankBin!,
            bankAccountNo: bank.bankAccountNo!,
            bankAccountName: bank.bankAccountName!,
          },
          select: { id: true },
        }));
      }
      await tx.orderItem.updateMany({ where: { ...due, instructorId }, data: { payoutId } });
      await tx.orderItem.updateMany({ where: { ...back, instructorId }, data: { clawbackPayoutId: payoutId } });
    }
    await tx.payoutPeriod.upsert({ where: { period }, create: { period, closedById: adminId }, update: {} });
    return {
      created: count('create'),
      updated: count('update'),
      skippedBelowMin: count('below_min'),
      skippedNoBank: count('no_bank'),
      skippedPaid: count('already_paid'),
    };
  }
}
