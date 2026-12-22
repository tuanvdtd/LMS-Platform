import {
  BadRequestException,
  ConflictException,
  HttpException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { AuditLogService } from '../admin/audit-log.service.js';
import { AUTH, type Auth, authCall } from '../auth/auth.js';
import { isGuid } from '../common/zod.pipe.js';
import { requireEnv } from '../env.js';
import { PrismaService } from '../infra/prisma.service.js';
import { TX_OPTIONS } from '../instructor-courses/instructor-courses.service.js';
import { STAFF_EMAIL_DOMAIN, type CreateModeratorInput } from './moderators.schemas.js';

const FE_URL = requireEnv('FE_URL');
// Chỉ đụng tới user đúng role này: id của admin/học viên → 404, không lỡ tay khoá admin.
const ROLE = 'moderator';
const SELECT = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  banned: true,
  moderatorProfile: { select: { contactEmail: true } },
  moderatorCategories: {
    orderBy: [{ category: { parent: { position: 'asc' } } }, { category: { position: 'asc' } }],
    select: { category: { select: { id: true, name: true } } },
  },
  _count: { select: { approvalsReviewed: true } },
} satisfies Prisma.UserSelect;

const present = ({
  banned,
  moderatorProfile,
  moderatorCategories,
  _count,
  ...u
}: Prisma.UserGetPayload<{ select: typeof SELECT }>) => ({
  ...u,
  contactEmail: moderatorProfile?.contactEmail ?? u.email,
  status: banned ? ('locked' as const) : ('active' as const),
  categories: moderatorCategories.map((m) => m.category),
  reviewedCount: _count.approvalsReviewed,
});

const usernameTaken = () =>
  new ConflictException({
    statusCode: 409,
    code: 'USERNAME_TAKEN',
    message: 'Tên đăng nhập đã được dùng',
  });

// Admin quản lý tài khoản moderator. Tạo/khoá đi qua Better Auth để session + cache Redis đúng.
@Injectable()
export class ModeratorsService {
  private readonly logger = new Logger(ModeratorsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(AUTH) private readonly auth: Auth,
    private readonly audit: AuditLogService,
  ) {}

  async list() {
    const rows = await this.prisma.user.findMany({
      where: { role: ROLE },
      orderBy: { createdAt: 'desc' },
      select: SELECT,
    });
    return { items: rows.map(present) };
  }

  async find(id: string) {
    const row = isGuid(id)
      ? await this.prisma.user.findFirst({
          where: { id, role: ROLE },
          select: SELECT,
        })
      : null;
    if (!row) throw new NotFoundException();
    return present(row);
  }

  // createUser không chạy trong transaction Prisma được → kiểm hết trước, ghi hồ sơ / danh mục lỗi thì xoá user.
  async create(input: CreateModeratorInput) {
    await this.assertSubcategories(input.categoryIds);
    const email = `${input.username}@${STAFF_EMAIL_DOMAIN}`;
    if (
      await this.prisma.user.findUnique({
        where: { email },
        select: { id: true },
      })
    ) {
      throw usernameTaken();
    }
    // Không password: moderator tự đặt qua mail mời (reset password tự tạo credential account).
    // Không truyền headers: guard Nest đã kiểm admin.
    const { user } = await authCall(() =>
      this.auth.api.createUser({
        body: {
          email,
          name: input.name,
          role: ROLE,
          data: { emailVerified: true },
        },
      }),
    ).catch((e: unknown) => {
      // Hai request cùng tên đăng nhập lọt qua bước kiểm trên → vẫn trả đúng mã để FE báo dưới ô đó.
      if (
        e instanceof HttpException &&
        (e.getResponse() as { code?: string }).code ===
          'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL'
      ) {
        throw usernameTaken();
      }
      throw e;
    });
    try {
      await this.prisma.$transaction([
        this.prisma.moderatorProfile.create({ data: { userId: user.id, contactEmail: input.contactEmail } }),
        this.prisma.moderatorCategory.createMany({
          data: input.categoryIds.map((categoryId) => ({ userId: user.id, categoryId })),
        }),
      ]);
    } catch (e) {
      await this.prisma.user.delete({ where: { id: user.id } });
      throw e;
    }
    // Tài khoản đã tạo xong: gửi mời lỗi thì không trả lỗi (tạo lại sẽ ăn 409), admin bấm "Gửi lại mail mời".
    await this.invite(user.email).catch((e: unknown) =>
      this.logger.error(`Không gửi được mail mời ${user.id}`, e),
    );
    return this.find(user.id);
  }

  async setCategories(id: string, categoryIds: string[]) {
    await this.find(id);
    await this.assertSubcategories(categoryIds);
    await this.prisma.$transaction(async (tx) => {
      // Không khoá thì hai admin lưu cùng lúc để lại hợp của cả hai tập.
      await tx.$queryRaw`SELECT 1 FROM moderator_profiles WHERE "userId" = ${id}::uuid FOR UPDATE`;
      await tx.moderatorCategory.deleteMany({ where: { userId: id } });
      await tx.moderatorCategory.createMany({ data: categoryIds.map((categoryId) => ({ userId: id, categoryId })) });
      await this.releaseClaims(tx, id, { course: { categoryId: { notIn: categoryIds } } });
    }, TX_OPTIONS);
    return this.find(id);
  }

  async setContactEmail(id: string, contactEmail: string) {
    await this.find(id);
    await this.prisma.moderatorProfile.upsert({
      where: { userId: id },
      create: { userId: id, contactEmail },
      update: { contactEmail },
    });
    return this.find(id);
  }

  // banUser/unbanUser kiểm quyền bằng session của admin → bắt buộc headers. Ban tự xoá session DB + Redis.
  async lock(id: string, actorId: string, headers: Headers) {
    await this.find(id);
    await authCall(() => this.auth.api.banUser({ body: { userId: id }, headers }));
    await this.releaseClaims(this.prisma, id);
    await this.audit.record({ actorId, action: 'user_lock', targetId: id, data: { reason: null, expiresAt: null } });
    return this.find(id);
  }

  async unlock(id: string, actorId: string, headers: Headers) {
    await this.find(id);
    await authCall(() => this.auth.api.unbanUser({ body: { userId: id }, headers }));
    await this.audit.record({ actorId, action: 'user_unlock', targetId: id });
    return this.find(id);
  }

  async resendInvite(id: string) {
    await this.invite((await this.find(id)).email);
  }

  // Chỉ người giữ mới tự bỏ nhận được: mất quyền duyệt mà không nhả thì khoá học bị giữ tới khi lượt nhận hết hạn.
  private releaseClaims(db: Prisma.TransactionClient, userId: string, where: Prisma.CourseApprovalWhereInput = {}) {
    return db.courseApproval.updateMany({
      where: { ...where, claimedById: userId, status: 'pending' },
      data: { claimedById: null, claimedAt: null },
    });
  }

  // ?invite=1 để sendResetPassword (auth.ts) gửi mail mời thay vì mail đặt lại mật khẩu.
  // Gọi server-side không qua rate limit.
  private invite(email: string) {
    return authCall(() =>
      this.auth.api.requestPasswordReset({
        body: { email, redirectTo: `${FE_URL}/reset-password?invite=1` },
      }),
    );
  }

  // Chỉ nhận danh mục cấp 2: khoá luôn gắn cấp 2, gán cấp 1 thì hàng đợi sẽ rỗng.
  private async assertSubcategories(ids: string[]) {
    if (!ids.length) return;
    const n = await this.prisma.category.count({
      where: { id: { in: ids }, parentId: { not: null } },
    });
    if (n !== ids.length) {
      throw new BadRequestException({
        statusCode: 400,
        code: 'INVALID_CATEGORY',
        message: 'Danh mục không hợp lệ',
      });
    }
  }
}
