import { randomUUID } from 'node:crypto';
import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, type PostStatus } from '@prisma/client';
import { IMAGE_EXT } from '../assets/file-check.js';
import type { AuthSession } from '../auth/auth.js';
import { isGuid, validationError } from '../common/zod.pipe.js';
import { PrismaService } from '../infra/prisma.service.js';
import { StorageService } from '../infra/storage.service.js';
import { TX_OPTIONS } from '../instructor-courses/instructor-courses.service.js';
import { courseSlug, slugify } from '../instructor-courses/slugify.js';
import { markOrphans, postImageKeys, syncPostImages } from './post-images.js';
import { canWriteFrom, excerptOf, publishProblems, readingMinutes } from './post-rules.js';
import { MY_POSTS_PAGE_SIZE, type MyPostsQuery, type PostUploadInput, type SavePostInput } from './posts.schemas.js';

type User = AuthSession['user'];

export const postNotFound = () =>
  new NotFoundException({ statusCode: 404, code: 'POST_NOT_FOUND', message: 'Không tìm thấy bài viết' });
const writeForbidden = () =>
  new ForbiddenException({ statusCode: 403, code: 'POST_WRITE_FORBIDDEN', message: 'Tài khoản của bạn chưa có quyền viết bài' });
const wrongState = (message: string) => new ConflictException({ statusCode: 409, code: 'POST_STATE', message });

const ROW = {
  id: true,
  title: true,
  slug: true,
  status: true,
  updatedAt: true,
  publishedAt: true,
  removedReason: true,
  likeCount: true,
  commentCount: true,
} satisfies Prisma.PostSelect;
const LIST_ROW = {
  ...ROW,
  coverUrl: true,
  readingMinutes: true,
  excerpt: true,
  autoExcerpt: true,
  topics: { select: { topic: { select: { name: true } } } },
} satisfies Prisma.PostSelect;
const MINE = {
  ...ROW,
  excerpt: true,
  coverUrl: true,
  bodyHtml: true,
  relatedCourseId: true,
  topics: { select: { topic: { select: { id: true, slug: true, name: true } } } },
} satisfies Prisma.PostSelect;

// Tác giả và admin. Phần đọc công khai ở posts-public.service.ts.
@Injectable()
export class PostsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async canWrite(user: Pick<User, 'id' | 'role'>): Promise<boolean> {
    const [profile, course] = await Promise.all([
      this.prisma.instructorProfile.findUnique({ where: { userId: user.id }, select: { userId: true } }),
      this.prisma.course.findFirst({ where: { instructorId: user.id, status: 'published' }, select: { id: true } }),
    ]);
    return canWriteFrom({ role: user.role ?? null, hasInstructorProfile: !!profile, hasPublishedCourse: !!course });
  }

  private async assertCanWrite(user: User) {
    if (!(await this.canWrite(user))) throw writeForbidden();
  }

  // Số bài từng trạng thái theo cùng từ khoá → nhãn tab luôn khớp danh sách đang lọc.
  async list(userId: string, { status, q, page }: MyPostsQuery) {
    const base: Prisma.PostWhereInput = { authorId: userId, ...(q && { id: { in: await this.searchIds(userId, q) } }) };
    const where = { ...base, ...(status && { status }) };
    const [rows, total, groups] = await Promise.all([
      this.prisma.post.findMany({
        where,
        orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
        select: LIST_ROW,
        skip: (page - 1) * MY_POSTS_PAGE_SIZE,
        take: MY_POSTS_PAGE_SIZE,
      }),
      this.prisma.post.count({ where }),
      this.prisma.post.groupBy({ by: ['status'], where: base, _count: { _all: true } }),
    ]);
    const counts: Record<PostStatus, number> = { draft: 0, published: 0, removed: 0 };
    for (const g of groups) counts[g.status] = g._count._all;
    return {
      items: rows.map(({ topics, excerpt, autoExcerpt, ...r }) => ({
        ...r,
        excerpt: excerpt || autoExcerpt || null,
        topics: topics.map((t) => t.topic.name),
      })),
      total,
      page,
      pageSize: MY_POSTS_PAGE_SIZE,
      counts,
    };
  }

  // Tìm không dấu trên tiêu đề bài của chính tác giả.
  private async searchIds(userId: string, q: string): Promise<string[]> {
    const pattern = `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT id::text AS id FROM posts
      WHERE "authorId" = ${userId}::uuid AND unaccent(title) ILIKE unaccent(${pattern})`;
    return rows.map((r) => r.id);
  }

  async get(userId: string, id: string) {
    const post = isGuid(id) ? await this.prisma.post.findFirst({ where: { id, authorId: userId }, select: MINE }) : null;
    if (!post) throw postNotFound();
    const { topics, ...rest } = post;
    return { ...rest, topics: topics.map((t) => t.topic) };
  }

  async create(user: User) {
    await this.assertCanWrite(user);
    return this.prisma.post.create({ data: { authorId: user.id }, select: { id: true } });
  }

  // Sửa / gỡ / xoá chỉ cần là chủ bài: người mất quyền viết (khoá bị gỡ) vẫn dọn được bài cũ của mình.
  async update(user: User, id: string, input: SavePostInput) {
    const post = await this.get(user.id, id);
    const { topicIds, ...fields } = input;
    if (fields.coverUrl && !this.storage.keyOfPublicUrl(fields.coverUrl)?.startsWith(`posts/${user.id}/`)) {
      throw validationError([{ path: ['coverUrl'], message: 'Ảnh bìa không hợp lệ' }]);
    }
    if (fields.relatedCourseId) {
      const own = await this.prisma.course.findFirst({
        where: { id: fields.relatedCourseId, instructorId: user.id, status: 'published' },
        select: { id: true },
      });
      if (!own) throw validationError([{ path: ['relatedCourseId'], message: 'Chỉ có thể chọn khoá học đã xuất bản của bạn' }]);
    }
    if (topicIds?.length && (await this.prisma.topic.count({ where: { id: { in: topicIds } } })) !== topicIds.length) {
      throw validationError([{ path: ['topicIds'], message: 'Chủ đề không tồn tại' }]);
    }
    // Bài đang công khai không được lưu thành bài thiếu tiêu đề / nội dung / chủ đề / ảnh bìa.
    if (post.status === 'published') {
      const problems = publishProblems({
        title: fields.title ?? post.title,
        bodyHtml: fields.bodyHtml ?? post.bodyHtml,
        topicCount: topicIds?.length ?? post.topics.length,
        coverUrl: fields.coverUrl === undefined ? post.coverUrl : fields.coverUrl,
      });
      if (problems.length) throw validationError(problems);
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.post.update({
        where: { id },
        data: {
          ...fields,
          ...(fields.bodyHtml !== undefined && {
            readingMinutes: readingMinutes(fields.bodyHtml),
            autoExcerpt: excerptOf(fields.bodyHtml),
          }),
        },
      });
      if (topicIds) {
        await tx.postTopic.deleteMany({ where: { postId: id } });
        await tx.postTopic.createMany({ data: topicIds.map((topicId) => ({ postId: id, topicId })) });
      }
      if (fields.bodyHtml !== undefined || fields.coverUrl !== undefined) {
        const keys = postImageKeys(
          fields.bodyHtml ?? post.bodyHtml,
          fields.coverUrl === undefined ? post.coverUrl : fields.coverUrl,
          (url) => this.storage.keyOfPublicUrl(url),
        );
        await syncPostImages(tx, id, keys);
      }
    }, TX_OPTIONS);
    return this.get(user.id, id);
  }

  async publish(user: User, id: string) {
    const post = await this.get(user.id, id);
    if (post.status === 'removed') {
      throw new ConflictException({
        statusCode: 409,
        code: 'POST_REMOVED',
        message: 'Không thể xuất bản lại bài viết đã bị quản trị viên gỡ',
      });
    }
    if (post.status === 'published') throw wrongState('Bài đã được xuất bản');
    await this.assertCanWrite(user);
    const problems = publishProblems({
      title: post.title,
      bodyHtml: post.bodyHtml,
      topicCount: post.topics.length,
      coverUrl: post.coverUrl,
    });
    if (problems.length) throw validationError(problems);
    const data = { status: 'published' as const, publishedAt: post.publishedAt ?? new Date() };
    if (post.slug) {
      await this.prisma.post.update({ where: { id }, data });
    } else {
      // Slug đẹp trước; trùng (hoặc tiêu đề toàn ký tự lạ) thì thêm hậu tố ngẫu nhiên như slug khoá học.
      const base = slugify(post.title);
      const taken = !base || !!(await this.prisma.post.findUnique({ where: { slug: base }, select: { id: true } }));
      try {
        await this.prisma.post.update({ where: { id }, data: { ...data, slug: taken ? courseSlug(post.title) : base } });
      } catch (err) {
        // Hai bài cùng tiêu đề xuất bản cùng lúc: unique chặn bài sau → thử lại với hậu tố.
        if (!(err instanceof Prisma.PrismaClientKnownRequestError) || err.code !== 'P2002') throw err;
        await this.prisma.post.update({ where: { id }, data: { ...data, slug: courseSlug(post.title) } });
      }
    }
    return this.get(user.id, id);
  }

  async unpublish(user: User, id: string) {
    const { count } = isGuid(id)
      ? await this.prisma.post.updateMany({ where: { id, authorId: user.id, status: 'published' }, data: { status: 'draft' } })
      : { count: 0 };
    if (count === 0) {
      await this.get(user.id, id); // không phải bài của mình → 404
      throw wrongState('Bài chưa được xuất bản');
    }
    return this.get(user.id, id);
  }

  // Xoá bài thì cặp bài–ảnh mất theo (cascade); ảnh không còn bài nào dùng được đánh dấu để job dọn.
  async remove(user: User, id: string) {
    if (!isGuid(id)) throw postNotFound();
    await this.prisma.$transaction(async (tx) => {
      const keys = (await tx.postImageUse.findMany({ where: { postId: id }, select: { key: true } })).map((u) => u.key);
      const { count } = await tx.post.deleteMany({ where: { id, authorId: user.id } });
      if (count === 0) throw postNotFound();
      await tx.contentReport.updateMany({
        where: { targetType: 'post', targetId: id, status: 'open' },
        data: { status: 'dismissed', handledAt: new Date(), actionTaken: 'dismissed' },
      });
      await markOrphans(tx, keys);
    }, TX_OPTIONS);
  }

  // Key do BE sinh, nằm trong thư mục của chính người tải; chữ ký gắn Content-Type + Content-Length.
  async createUpload(user: User, body: PostUploadInput) {
    await this.assertCanWrite(user);
    const key = `posts/${user.id}/${randomUUID()}.${IMAGE_EXT[body.mimeType]}`;
    const uploadUrl = await this.storage.presignPut('public', key, body.mimeType, body.sizeBytes);
    // Ảnh vừa ký chưa thuộc bài nào: mồ côi ngay từ đầu, upload bỏ ngang thì job dọn xoá sau 24 giờ.
    await this.prisma.postImage.create({ data: { key, orphanedAt: new Date() } });
    return { key, uploadUrl, headers: { 'Content-Type': body.mimeType }, publicUrl: this.storage.publicUrl(key) };
  }
}
