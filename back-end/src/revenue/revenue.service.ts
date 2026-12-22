import { ForbiddenException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../infra/prisma.service.js';
import { TX_OPTIONS } from '../instructor-courses/instructor-courses.service.js';
import { maskAccountNo } from '../instructor-applications/application-rules.js';
import { MailService } from '../mail/mail.service.js';
import { NotificationsGateway } from '../notifications/notifications.gateway.js';
import type { PayoutAccountInput } from './revenue.schemas.js';

export const PAYOUT_MIN_VND = 200_000; // Dưới ngưỡng cộng dồn kỳ sau
const SHARE_KEY = 'revenue_share_pct';
const PAGE_SIZE = 20;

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
      await tx.payout.updateMany({ where: { instructorId: userId, status: 'pending' }, data: { ...input, bankChangedAt: new Date() } });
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
}
