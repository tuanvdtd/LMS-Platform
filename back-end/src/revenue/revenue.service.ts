import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { isGuid, validationError } from '../common/zod.pipe.js';
import { PrismaService } from '../infra/prisma.service.js';
import { TX_OPTIONS } from '../instructor-courses/instructor-courses.service.js';
import { maskAccountNo } from '../instructor-applications/application-rules.js';
import { MailService } from '../mail/mail.service.js';
import { NotificationsGateway } from '../notifications/notifications.gateway.js';
import { vietQrUrl } from './bank.js';
import { payoutNet } from './payout-net.js';
import { isPeriodEnded, periodEnd } from './period.js';
import type { AdminPayoutsQuery, MarkPaidInput, PayoutAccountInput } from './revenue.schemas.js';

export const PAYOUT_MIN_VND = 200_000; // Dưới ngưỡng cộng dồn kỳ sau
const SHARE_KEY = 'revenue_share_pct';
const PAGE_SIZE = 20;
// Chỉ riêng chốt kỳ dùng Serializable. KHÔNG sửa TX_OPTIONS dùng chung.
// ~6 query/tx, DB dev ~1-2s/query → timeout 30s như curriculum.service (15s không đủ).
// ponytail: ~3-4 query/giảng viên trong 1 tx 30s → chốt được ~5-7 giảng viên trên DB dev chậm; nhiều hơn thì gom insert/update theo lô hoặc nâng timeout (P2028 hiện ra 500).
const CLOSE_TX = { ...TX_OPTIONS, timeout: 30_000, isolationLevel: Prisma.TransactionIsolationLevel.Serializable };

// Đơn còn tiền thật: hoàn một phần thì các khoá chưa hoàn vẫn tính.
export const PAID_STATUSES: ('paid' | 'partially_refunded')[] = ['paid', 'partially_refunded'];

// Item tính vào doanh thu giảng viên.
export const earnedItems = (extra: Prisma.OrderItemWhereInput = {}): Prisma.OrderItemWhereInput => ({
  refundedAt: null,
  order: { status: { in: PAID_STATUSES } },
  ...extra,
});

// Item đã nằm trong một payout rồi mới bị hoàn: trừ vào lần chốt kỳ kế tiếp.
export const clawbackItems = (extra: Prisma.OrderItemWhereInput = {}): Prisma.OrderItemWhereInput => ({
  refundedAt: { not: null },
  payoutId: { not: null },
  clawbackPayoutId: null,
  ...extra,
});

const BANK = { bankBin: true, bankAccountNo: true, bankAccountName: true } as const;

@Injectable()
export class RevenueService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly notifications: NotificationsGateway,
  ) {}

  // ---- Tỷ lệ chia ----

  // Seed migration bảo đảm luôn có; sai dạng là lỗi hệ thống → 500 + Sentry.
  async getSharePct() {
    const row = await this.prisma.platformSetting.findUniqueOrThrow({ where: { key: SHARE_KEY } });
    const pct = row.value;
    if (typeof pct !== 'number' || !Number.isInteger(pct) || pct < 0 || pct > 100) {
      throw new Error(`platform_settings.${SHARE_KEY} không hợp lệ: ${JSON.stringify(pct)}`);
    }
    return { sharePct: pct, updatedAt: row.updatedAt };
  }

  async setSharePct(sharePct: number, adminId: string) {
    await this.prisma.platformSetting.upsert({
      where: { key: SHARE_KEY },
      create: { key: SHARE_KEY, value: sharePct, updatedById: adminId },
      update: { value: sharePct, updatedById: adminId },
    });
    return this.getSharePct();
  }

  // ---- Giảng viên ----

  // identityName: họ tên trên giấy tờ đã xác minh, để FE cảnh báo khi chủ tài khoản khác tên.
  async getPayoutAccount(userId: string) {
    const [p, app] = await Promise.all([
      this.prisma.instructorProfile.findUnique({ where: { userId }, select: BANK }),
      this.prisma.instructorApplication.findUnique({ where: { userId }, select: { identityName: true } }),
    ]);
    return { verified: !!p, account: p?.bankBin ? p : null, identityName: app?.identityName ?? null };
  }

  // Không có DELETE: khoá trả phí luôn cần TK. Đổi sang tài khoản khác → báo email + thông báo trong app.
  async setPayoutAccount(userId: string, input: PayoutAccountInput) {
    const before = await this.prisma.instructorProfile.findUnique({
      where: { userId },
      select: { ...BANK, user: { select: { email: true } } },
    });
    if (!before) {
      throw new ForbiddenException({ statusCode: 403, code: 'INSTRUCTOR_NOT_VERIFIED', message: 'Bạn chưa là giảng viên cao cấp' });
    }
    const same =
      before.bankBin === input.bankBin && before.bankAccountNo === input.bankAccountNo && before.bankAccountName === input.bankAccountName;
    if (same) return this.getPayoutAccount(userId);
    const masked = maskAccountNo(input.bankAccountNo)!;
    const notification = await this.prisma.$transaction(async (tx) => {
      await tx.instructorProfile.update({ where: { userId }, data: input });
      return tx.notification.create({
        data: {
          userId,
          type: 'payout_account',
          title: 'Tài khoản nhận tiền vừa được đổi',
          body: `Doanh thu sẽ chuyển vào ${input.bankAccountName} · ${masked}. Nếu bạn không thực hiện thay đổi này, hãy đổi mật khẩu ngay.`,
          link: '/instructor/payout',
          data: {},
        },
      });
    }, TX_OPTIONS);
    this.notifications.push(notification); // sau commit
    // Không await: MailService không throw, lỗi chỉ ghi log.
    void this.mail.sendPayoutAccountChanged(before.user.email, { accountName: input.bankAccountName, masked, at: new Date() });
    return this.getPayoutAccount(userId);
  }

  async summary(userId: string) {
    const [{ sharePct }, unsettled, owed, byStatus] = await Promise.all([
      this.getSharePct(),
      this.prisma.orderItem.aggregate({
        where: earnedItems({ instructorId: userId, payoutId: null }),
        _sum: { instructorEarnAmount: true },
      }),
      this.prisma.orderItem.aggregate({ where: clawbackItems({ instructorId: userId }), _sum: { instructorEarnAmount: true } }),
      this.prisma.payout.groupBy({ by: ['status'], where: { instructorId: userId }, _sum: { amount: true } }),
    ]);
    const sumOf = (s: 'pending' | 'paid') => byStatus.find((r) => r.status === s)?._sum.amount ?? 0;
    const deductions = owed._sum.instructorEarnAmount ?? 0;
    return {
      sharePct,
      unsettled: (unsettled._sum.instructorEarnAmount ?? 0) - deductions,
      deductions,
      pending: sumOf('pending'),
      paid: sumOf('paid'),
    };
  }

  async myPayouts(userId: string, page: number) {
    const where = { instructorId: userId };
    const [items, total] = await Promise.all([
      this.prisma.payout.findMany({
        where,
        orderBy: [{ period: 'desc' }],
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: { id: true, period: true, amount: true, status: true, paidAt: true, bankTxnRef: true },
      }),
      this.prisma.payout.count({ where }),
    ]);
    return { items, total, page, pageSize: PAGE_SIZE };
  }

  // ---- Admin: payout ----

  async adminPayouts(q: AdminPayoutsQuery) {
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

  async adminPayout(id: string) {
    const payout = isGuid(id)
      ? await this.prisma.payout.findUnique({
          where: { id },
          include: {
            instructor: { select: { id: true, name: true, email: true } },
            items: {
              orderBy: { order: { paidAt: 'asc' } },
              select: {
                id: true,
                unitPriceAmount: true,
                instructorEarnAmount: true,
                course: { select: { id: true, title: true } },
                order: { select: { paidAt: true } },
              },
            },
            clawbacks: {
              orderBy: { refundedAt: 'asc' },
              select: { id: true, instructorEarnAmount: true, refundedAt: true, course: { select: { id: true, title: true } } },
            },
          },
        })
      : null;
    if (!payout) throw new NotFoundException();
    const { items, ...rest } = payout;
    return {
      ...rest,
      items: items.map(({ order, ...i }) => ({ ...i, paidAt: order.paidAt })),
      qrUrl: payout.status === 'pending' ? vietQrUrl(payout) : null,
    };
  }

  // Một câu UPDATE có điều kiện → bấm 2 lần / 2 admin cùng bấm chỉ một lần thành công.
  async markPaid(id: string, adminId: string, input: MarkPaidInput) {
    if (!isGuid(id)) throw new NotFoundException();
    const res = await this.prisma.payout.updateMany({
      where: { id, status: 'pending' },
      data: { status: 'paid', paidAt: new Date(), paidById: adminId, bankTxnRef: input.bankTxnRef },
    });
    if (res.count === 0) {
      const exists = await this.prisma.payout.count({ where: { id } });
      if (!exists) throw new NotFoundException();
      throw new ConflictException({ statusCode: 409, code: 'PAYOUT_ALREADY_PAID', message: 'Payout đã được trả' });
    }
    return this.adminPayout(id);
  }

  // ---- Admin: chốt kỳ ----

  async closePeriod(period: string) {
    if (!isPeriodEnded(period)) {
      throw validationError([{ path: ['period'], message: 'Chỉ có thể chốt tháng đã kết thúc' }]);
    }
    // Retry bọc NGOÀI transaction: lỗi serialize / trùng unique khi 2 lần chốt chạy song song.
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.prisma.$transaction((tx) => this.closeInTx(tx, period), CLOSE_TX);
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

  private async closeInTx(tx: Prisma.TransactionClient, period: string) {
    const end = periodEnd(period);
    const base = earnedItems({ payoutId: null, order: { status: { in: PAID_STATUSES }, paidAt: { lt: end } } });
    const back = clawbackItems({ refundedAt: { lt: end } });
    const sumBy = (where: Prisma.OrderItemWhereInput) =>
      tx.orderItem
        .groupBy({ by: ['instructorId'], where, _sum: { instructorEarnAmount: true } })
        .then((rows) => new Map(rows.map((r) => [r.instructorId, r._sum.instructorEarnAmount ?? 0])));
    const [earned, owed] = await Promise.all([sumBy(base), sumBy(back)]);
    const result = { created: 0, updated: 0, skippedBelowMin: 0, skippedNoBank: 0, skippedPaid: 0 };

    for (const instructorId of new Set([...earned.keys(), ...owed.keys()])) {
      const amount = payoutNet(earned.get(instructorId) ?? 0, owed.get(instructorId) ?? 0, PAYOUT_MIN_VND);
      if (amount === null) {
        result.skippedBelowMin++;
        continue;
      }
      const key = { instructorId_period: { instructorId, period } };
      const existing = await tx.payout.findUnique({ where: key, select: { id: true, status: true } });
      if (existing?.status === 'paid') {
        result.skippedPaid++; // không sửa payout đã trả, dồn kỳ sau
        continue;
      }
      let payoutId: string;
      if (existing) {
        // Giữ nguyên snapshot ngân hàng của payout đang chờ.
        await tx.payout.update({ where: { id: existing.id }, data: { amount: { increment: amount } } });
        payoutId = existing.id;
        result.updated++;
      } else {
        const bank = await tx.instructorProfile.findUnique({ where: { userId: instructorId }, select: BANK });
        if (!bank?.bankBin || !bank.bankAccountNo || !bank.bankAccountName) {
          result.skippedNoBank++; // Đặt giá khoá trả phí đã bắt buộc có TK; chỉ gặp với dữ liệu cũ/seed tay
          continue;
        }
        const created = await tx.payout.create({
          data: {
            instructorId,
            period,
            amount,
            bankBin: bank.bankBin,
            bankAccountNo: bank.bankAccountNo,
            bankAccountName: bank.bankAccountName,
          },
          select: { id: true },
        });
        payoutId = created.id;
        result.created++;
      }
      await tx.orderItem.updateMany({ where: { ...base, instructorId }, data: { payoutId } });
      await tx.orderItem.updateMany({ where: { ...back, instructorId }, data: { clawbackPayoutId: payoutId } });
    }
    return result;
  }
}
