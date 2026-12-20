import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { AVATAR_MIN, imageProblem, THUMBNAIL_MAX_BYTES } from '../assets/file-check.js';
import { AUTH, type Auth } from '../auth/auth.js';
import { validationError } from '../common/zod.pipe.js';
import { PrismaService } from '../infra/prisma.service.js';
import { StorageService } from '../infra/storage.service.js';

// Ảnh hồ sơ của tài khoản (user.image).
@Injectable()
export class AvatarService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    @Inject(AUTH) private readonly auth: Auth,
  ) {}

  // Người duyệt đang xem ảnh này; đổi giữa chừng thì ảnh được duyệt khác ảnh học viên thấy.
  async assertNotUnderReview(userId: string) {
    const app = await this.prisma.instructorApplication.findUnique({ where: { userId }, select: { status: true } });
    if (app?.status === 'pending') {
      throw new ConflictException({
        statusCode: 409,
        code: 'APPLICATION_LOCKED',
        message: 'Không thể thay đổi ảnh hồ sơ khi đơn giảng viên cao cấp đang chờ duyệt.',
      });
    }
  }

  // Key do POST /me/avatar/uploads sinh, ảnh đã nằm trên R2 public.
  async save(userId: string, key: string): Promise<{ image: string }> {
    const ext = new RegExp(`^avatars/${userId}/[0-9a-f-]{36}\\.(jpg|png|webp)$`).exec(key)?.[1];
    // Key sai / của người khác: không xoá gì — avatar public nên ai cũng đọc được key người khác.
    if (!ext) throw validationError([{ path: ['key'], message: 'Ảnh không hợp lệ' }]);
    try {
      await this.assertNotUnderReview(userId);
      const problem = await this.check(key, ext);
      if (problem) throw validationError([{ path: ['key'], message: problem }]);
    } catch (e) {
      // Key chắc chắn của user này → dọn object vừa tải để khỏi thành rác.
      await this.storage.delete('public', key).catch(() => undefined);
      throw e;
    }
    const { image: old } = await this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { image: true } });
    const image = this.storage.publicUrl(key);
    // Ghi qua internalAdapter để phiên đăng nhập lưu ở Redis cũng nhận ảnh mới.
    const ctx = await this.auth.$context;
    await ctx.internalAdapter.updateUser(userId, { image });
    // Chỉ xoá ảnh cũ do mình sinh; ảnh Google OAuth là URL ngoài → keyOfPublicUrl trả null.
    const oldKey = this.storage.keyOfPublicUrl(old);
    if (oldKey?.startsWith(`avatars/${userId}/`) && oldKey !== key) {
      await this.storage.delete('public', oldKey).catch(() => undefined);
    }
    return { image };
  }

  private async check(key: string, ext: string): Promise<string | null> {
    const head = await this.storage.head('public', key);
    if (!head) return 'Chưa tải ảnh lên';
    if (head.size > THUMBNAIL_MAX_BYTES) return 'Ảnh tối đa 5 MB';
    return imageProblem(await this.storage.read('public', key), ext, AVATAR_MIN);
  }
}
