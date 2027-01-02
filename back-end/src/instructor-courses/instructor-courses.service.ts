import { ConflictException, HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, type CourseStatus } from '@prisma/client';
import { imageProblem, mp4Duration, PROMO_MAX_BYTES, THUMBNAIL_MAX_BYTES, THUMBNAIL_MIN } from '../assets/file-check.js';
import { conflict } from '../common/http.js';
import { type FieldError, isGuid, validationError } from '../common/zod.pipe.js';
import { PrismaService } from '../infra/prisma.service.js';
import { StorageService } from '../infra/storage.service.js';
import { priceChangeProblem } from '../revenue/price-guard.js';
import { buildChecklist } from './course-checklist.js';
import { COURSES_PAGE_SIZE, type ListCoursesQuery, type UpdateCourseInput } from './instructor-courses.schemas.js';
import { courseSlug } from './slugify.js';

const REF = { select: { id: true, slug: true, name: true } } as const;
export const COURSE_SELECT = {
  id: true,
  slug: true,
  status: true,
  priceAmount: true,
  publishedAt: true,
  title: true,
  subtitle: true,
  description: true,
  language: true,
  level: true,
  thumbnailUrl: true,
  promoVideoUrl: true,
  learningObjectives: true,
  requirements: true,
  targetAudience: true,
  updatedAt: true,
  removedReason: true,
  removedAt: true,
  enrollmentCount: true,
  category: { select: { id: true, slug: true, name: true, parent: REF } },
  topics: {
    select: { isPrimary: true, topic: REF },
    orderBy: [{ isPrimary: 'desc' }, { topic: { name: 'asc' } }],
  },
  domains: {
    select: { domain: { select: { id: true, name: true, topicId: true } } },
    orderBy: { domain: { position: 'asc' } },
  },
  // Lần gửi duyệt gần nhất: FE hiện lý do bị từ chối.
  approvals: {
    orderBy: { createdAt: 'desc' },
    take: 1,
    select: { status: true, reason: true, createdAt: true, reviewedAt: true },
  },
} satisfies Prisma.CourseSelect;
export type CourseRow = Prisma.CourseGetPayload<{ select: typeof COURSE_SELECT }>;
export type LectureStats = { published: number; videoSeconds: number; processingVideos: number; failedVideos: number };

// 409 COURSE_LOCKED: khoá đang chờ duyệt / không ở trạng thái cho phép thao tác.
export const courseLocked = (message = 'Không thể chỉnh sửa khoá học đang chờ duyệt') =>
  new ConflictException({ statusCode: 409, code: 'COURSE_LOCKED', message });

const categoryLocked = () =>
  new ConflictException({
    statusCode: 409,
    code: 'CATEGORY_LOCKED',
    message: 'Không thể thay đổi thể loại sau lần xuất bản đầu tiên',
  });

const PRICE_MESSAGES: Record<string, string> = {
  PRICE_LOCKED: 'Giá không thể thay đổi sau lần xuất bản đầu tiên. Vui lòng dùng coupon để giảm giá',
  COURSE_LOCKED: 'Chỉ có thể đổi giá khi khoá học là bản nháp',
  INSTRUCTOR_NOT_VERIFIED: 'Cần đăng ký giảng viên cao cấp để bán khoá trả phí',
  PAYOUT_ACCOUNT_REQUIRED: 'Cần khai tài khoản ngân hàng trước khi bán khoá trả phí',
};

@Injectable()
export class InstructorCoursesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  // Trùng slug (P2002) → sinh hậu tố mới, thử 1 lần nữa. Khoá mới không đụng
  // unique nào khác nên P2002 ở đây chỉ có thể là slug.
  async create(instructorId: string, title: string): Promise<{ id: string }> {
    try {
      return await this.createOnce(instructorId, title);
    } catch (e) {
      if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002')) throw e;
      return this.createOnce(instructorId, title);
    }
  }

  // Số khoá từng trạng thái theo cùng từ khoá → nhãn tab luôn khớp danh sách đang lọc.
  async list(instructorId: string, { status, q, page }: ListCoursesQuery) {
    const base: Prisma.CourseWhereInput = { instructorId, ...(q && { id: { in: await this.searchIds(instructorId, q) } }) };
    const where = { ...base, ...(status && { status }) };
    const [courses, total, groups] = await Promise.all([
      this.prisma.course.findMany({
        where,
        orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
        select: { ...COURSE_SELECT, ratingAvg: true, ratingCount: true },
        skip: (page - 1) * COURSES_PAGE_SIZE,
        take: COURSES_PAGE_SIZE,
      }),
      this.prisma.course.count({ where }),
      this.prisma.course.groupBy({ by: ['status'], where: base, _count: { _all: true } }),
    ]);
    const counts: Record<CourseStatus, number> = { draft: 0, in_review: 0, published: 0, unpublished: 0 };
    for (const g of groups) counts[g.status] = g._count._all;
    const stats = await this.lectureStats(courses.map((c) => c.id));
    const items = courses.map((c) => {
      const checklist = this.checklistFor(c, stats.get(c.id));
      return {
        id: c.id,
        slug: c.slug,
        title: c.title,
        status: c.status,
        publishedAt: c.publishedAt,
        thumbnailUrl: c.thumbnailUrl,
        updatedAt: c.updatedAt,
        progress: { done: checklist.filter((i) => i.done).length, total: checklist.length },
        enrollmentCount: c.enrollmentCount,
        ratingAvg: Number(c.ratingAvg),
        ratingCount: c.ratingCount,
        // Khoá bị từ chối quay về nháp → FE dựa vào đây để tách "bị từ chối, cần sửa" khỏi nháp chưa gửi.
        lastReview: c.approvals[0] ?? null,
      };
    });
    return { items, total, page, pageSize: COURSES_PAGE_SIZE, counts };
  }

  options(instructorId: string) {
    return this.prisma.course.findMany({
      where: { instructorId },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, title: true, status: true, publishedAt: true },
    });
  }

  // Tìm không dấu trên tên khoá của chính giảng viên.
  private async searchIds(instructorId: string, q: string): Promise<string[]> {
    const pattern = `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT id::text AS id FROM courses
      WHERE "instructorId" = ${instructorId}::uuid AND unaccent(title) ILIKE unaccent(${pattern})`;
    return rows.map((r) => r.id);
  }

  async detail(id: string, instructorId: string, db: Prisma.TransactionClient = this.prisma) {
    return this.present(await this.assertOwned(id, instructorId, db), db);
  }

  // Dạng trả về của một khoá (giảng viên + admin duyệt dùng chung).
  async present(course: CourseRow, db: Prisma.TransactionClient = this.prisma) {
    const stats = await this.lectureStats([course.id], db);
    const { topics, domains, approvals, ...rest } = course;
    return {
      ...rest,
      topics: topics.map(({ isPrimary, topic }) => ({ ...topic, isPrimary })),
      domains: domains.map((d) => d.domain),
      lastReview: approvals[0] ?? null,
      checklist: this.checklistFor(course, stats.get(course.id)),
    };
  }

  async update(id: string, instructorId: string, body: UpdateCourseInput) {
    const course = await this.assertEditable(id, instructorId);
    const { topics, domainIds, ...fields } = body;
    const topicIds = topics?.map((t) => t.id) ?? course.topics.map((t) => t.topic.id);
    // Khoá cũ chưa có thể loại vẫn được chọn, nếu không sẽ không gửi duyệt lại được.
    if (course.publishedAt && course.category && fields.categoryId !== undefined && fields.categoryId !== course.category.id) {
      throw categoryLocked();
    }

    const errors: FieldError[] = [];
    if (fields.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: fields.categoryId },
        select: { parentId: true },
      });
      if (!category?.parentId) errors.push({ path: ['categoryId'], message: 'Hãy chọn một thể loại con' });
    }
    if (topics?.length) {
      const found = await this.prisma.topic.count({ where: { id: { in: topics.map((t) => t.id) } } });
      if (found < topics.length) errors.push({ path: ['topics'], message: 'Chủ đề không tồn tại' });
    }
    if (domainIds?.length) {
      const found = await this.prisma.skillDomain.count({ where: { id: { in: domainIds }, topicId: { in: topicIds } } });
      if (found < domainIds.length) errors.push({ path: ['domainIds'], message: 'Phần kiến thức không thuộc chủ đề đã chọn' });
    }
    if (errors.length) throw validationError(errors);

    await this.prisma.$transaction(
      async (tx) => {
        await this.lockEditable(tx, id);
        // updatedAt gán tay: PATCH chỉ đổi topic cũng phải đẩy khoá lên đầu danh sách.
        await tx.course.update({ where: { id }, data: { ...fields, updatedAt: new Date() } });
        if (domainIds !== undefined) {
          await tx.courseDomain.deleteMany({ where: { courseId: id } });
          await tx.courseDomain.createMany({ data: domainIds.map((domainId) => ({ courseId: id, domainId })) });
        } else if (topics !== undefined) {
          await tx.courseDomain.deleteMany({ where: { courseId: id, domain: { topicId: { notIn: topicIds } } } });
        }
        if (topics === undefined) return;
        // Thay cả bộ: xoá hết rồi tạo lại nên không lúc nào có 2 dòng isPrimary (uq_course_primary_topic).
        await tx.courseTopic.deleteMany({ where: { courseId: id } });
        await tx.courseTopic.createMany({
          data: topics.map((t) => ({ courseId: id, topicId: t.id, isPrimary: t.isPrimary })),
        });
      },
    );
    return this.detail(id, instructorId);
  }

  private createOnce(instructorId: string, title: string) {
    return this.prisma.$transaction(
      async (tx) => {
        const course = await tx.course.create({
          data: { instructorId, title, slug: courseSlug(title) },
          select: { id: true },
        });
        await tx.section.create({
          data: {
            courseId: course.id,
            title: 'Giới thiệu',
            position: 1,
            items: { create: { courseId: course.id, type: 'lecture', title: 'Giới thiệu', position: 1 } },
          },
        });
        return course;
      },
    );
  }

  // Không phải chủ khoá cũng trả 404 để không lộ khoá của người khác.
  // Module curriculum dùng lại.
  async assertOwned(id: string, instructorId: string, db: Prisma.TransactionClient = this.prisma): Promise<CourseRow> {
    const course = isGuid(id)
      ? await db.course.findFirst({ where: { id, instructorId }, select: COURSE_SELECT })
      : null;
    if (!course) throw new NotFoundException();
    return course;
  }

  // Như assertOwned + khoá đang chờ duyệt thì không sửa được (409 COURSE_LOCKED).
  async assertEditable(id: string, instructorId: string): Promise<CourseRow> {
    const course = await this.assertOwned(id, instructorId);
    if (course.status === 'in_review') throw courseLocked();
    return course;
  }

  // Gọi đầu transaction ghi: gửi duyệt có thể chen vào sau assertEditable, nên khoá dòng rồi đọc lại trạng thái.
  async lockEditable(tx: Prisma.TransactionClient, id: string): Promise<void> {
    const [row] = await tx.$queryRaw<{ status: CourseStatus }[]>`
      SELECT status::text AS status FROM courses WHERE id = ${id}::uuid FOR UPDATE`;
    if (!row) throw new NotFoundException();
    if (row.status === 'in_review') throw courseLocked();
  }

  private writeEditable(id: string, data: Prisma.CourseUpdateInput) {
    return this.prisma.$transaction(async (tx) => {
      await this.lockEditable(tx, id);
      await tx.course.update({ where: { id }, data: { ...data, updatedAt: new Date() } });
    });
  }

  // Đặt giá: luật nằm ở priceChangeProblem().
  async setPrice(id: string, instructorId: string, priceAmount: number) {
    const course = await this.assertOwned(id, instructorId);
    const profile = await this.prisma.instructorProfile.findUnique({
      where: { userId: instructorId },
      select: { bankBin: true },
    });
    const problem = priceChangeProblem({
      status: course.status,
      publishedAt: course.publishedAt,
      newPriceAmount: priceAmount,
      isVerified: !!profile,
      hasPayoutAccount: !!profile?.bankBin,
    });
    if (problem) {
      throw new HttpException(
        { statusCode: problem.status, code: problem.code, message: PRICE_MESSAGES[problem.code] },
        problem.status,
      );
    }
    // Điều kiện trong where chống race với submit: khoá đã in_review thì không ghi.
    const res = await this.prisma.course.updateMany({
      where: { id, status: 'draft', publishedAt: null },
      data: { priceAmount, updatedAt: new Date() },
    });
    if (res.count === 0) throw courseLocked('Chỉ có thể đổi giá khi khoá học là bản nháp');
    return this.detail(id, instructorId);
  }

  // Ảnh bìa: key do POST /instructor/assets/uploads sinh, ảnh đã nằm trên R2 public.
  async setThumbnail(id: string, instructorId: string, key: string) {
    const course = await this.assertEditable(id, instructorId);
    const ext = new RegExp(`^thumbnails/${instructorId}/[0-9a-f-]{36}\\.(jpg|png|webp)$`).exec(key)?.[1];
    if (!ext) throw validationError([{ path: ['key'], message: 'Ảnh không hợp lệ' }]);
    const problem = await this.checkThumbnail(key, ext);
    if (problem) {
      await this.storage.delete('public', key);
      throw validationError([{ path: ['key'], message: problem }]);
    }
    await this.writeEditable(id, { thumbnailUrl: this.storage.publicUrl(key) });
    await this.dropOldPublic(id, { thumbnailUrl: course.thumbnailUrl }, key);
    return this.detail(id, instructorId);
  }

  // Video giới thiệu: như ảnh bìa, file đã nằm trên R2 public, không vào assets.
  async setPromoVideo(id: string, instructorId: string, key: string) {
    const course = await this.assertEditable(id, instructorId);
    if (!new RegExp(`^promos/${instructorId}/[0-9a-f-]{36}\\.mp4$`).test(key)) {
      throw validationError([{ path: ['key'], message: 'Video không hợp lệ' }]);
    }
    const problem = await this.checkPromo(key);
    if (problem) {
      await this.storage.delete('public', key);
      throw validationError([{ path: ['key'], message: problem }]);
    }
    await this.writeEditable(id, { promoVideoUrl: this.storage.publicUrl(key) });
    await this.dropOldPublic(id, { promoVideoUrl: course.promoVideoUrl }, key);
    return this.detail(id, instructorId);
  }

  async removePromoVideo(id: string, instructorId: string) {
    const course = await this.assertEditable(id, instructorId);
    await this.writeEditable(id, { promoVideoUrl: null });
    await this.dropOldPublic(id, { promoVideoUrl: course.promoVideoUrl }, null);
    return this.detail(id, instructorId);
  }

  // Khoá từng xuất bản còn học viên, đơn hàng và chứng chỉ nên không xoá được.
  // Điều kiện nằm trong where để không xoá nhầm khoá vừa được gửi duyệt.
  async remove(id: string, instructorId: string): Promise<void> {
    const course = await this.assertOwned(id, instructorId);
    const { count } = await this.prisma.course.deleteMany({
      where: { id, instructorId, status: 'draft', publishedAt: null },
    });
    if (!count) throw conflict('COURSE_NOT_DELETABLE', 'Chỉ có thể xoá khoá học nháp chưa từng xuất bản');
    await this.dropOldPublic(id, { thumbnailUrl: course.thumbnailUrl }, null);
    await this.dropOldPublic(id, { promoVideoUrl: course.promoVideoUrl }, null);
  }

  // Xoá object cũ trên R2 public: chỉ khi là file của mình, khác key mới, và không khoá nào khác dùng cùng URL.
  // Lỗi xoá chỉ để lại rác, không làm hỏng request (StorageService đã gửi Sentry).
  private async dropOldPublic(
    id: string,
    old: { thumbnailUrl: string | null } | { promoVideoUrl: string | null },
    newKey: string | null,
  ) {
    const url = Object.values(old)[0];
    const oldKey = this.storage.keyOfPublicUrl(url);
    if (!oldKey || oldKey === newKey) return;
    const shared = await this.prisma.course.count({ where: { ...old, id: { not: id } } });
    if (shared === 0) await this.storage.delete('public', oldKey).catch(() => undefined);
  }

  // groupBy không group theo videoAsset.status được → đếm video đang xử lý / lỗi bằng query riêng.
  async lectureStats(
    courseIds: string[],
    db: Prisma.TransactionClient = this.prisma,
  ): Promise<Map<string, LectureStats>> {
    const published = { courseId: { in: courseIds }, type: 'lecture' as const, isPublished: true };
    const [rows, pending] = await Promise.all([
      db.curriculumItem.groupBy({
        by: ['courseId', 'lectureKind'],
        where: published,
        _count: { _all: true },
        _sum: { durationSec: true },
      }),
      db.curriculumItem.findMany({
        where: { ...published, lectureKind: 'video', videoAsset: { status: { in: ['processing', 'failed'] } } },
        select: { courseId: true, videoAsset: { select: { status: true } } },
      }),
    ]);
    const stats = new Map<string, LectureStats>();
    const of = (courseId: string) => {
      const s = stats.get(courseId) ?? { published: 0, videoSeconds: 0, processingVideos: 0, failedVideos: 0 };
      stats.set(courseId, s);
      return s;
    };
    for (const r of rows) {
      const s = of(r.courseId);
      s.published += r._count._all;
      if (r.lectureKind === 'video') s.videoSeconds += r._sum.durationSec ?? 0;
    }
    for (const p of pending) {
      if (p.videoAsset?.status === 'processing') of(p.courseId).processingVideos++;
      else of(p.courseId).failedVideos++;
    }
    return stats;
  }

  checklistFor(c: CourseRow, s: LectureStats | undefined) {
    return buildChecklist({
      ...c,
      hasPrimaryTopic: c.topics.some((t) => t.isPrimary),
      categoryDepth: c.category ? (c.category.parent ? 2 : 1) : null,
      publishedLectureCount: s?.published ?? 0,
      videoSeconds: s?.videoSeconds ?? 0,
      processingVideos: s?.processingVideos ?? 0,
      failedVideos: s?.failedVideos ?? 0,
    });
  }

  private async checkThumbnail(key: string, ext: string): Promise<string | null> {
    const head = await this.storage.head('public', key);
    if (!head) return 'Chưa tải ảnh lên';
    if (head.size > THUMBNAIL_MAX_BYTES) return 'Ảnh tối đa 5 MB';
    // Đọc cả ảnh (≤5 MB): JPEG có EXIF lớn có thể đặt kích thước sau 64 KB đầu.
    return imageProblem(await this.storage.read('public', key), ext, THUMBNAIL_MIN);
  }

  private async checkPromo(key: string): Promise<string | null> {
    const head = await this.storage.head('public', key);
    if (!head) return 'Chưa tải video lên';
    if (head.size > PROMO_MAX_BYTES) return 'Video giới thiệu tối đa 200 MB';
    const seconds = await mp4Duration((offset, length) => this.storage.read('public', key, { offset, length }), head.size);
    return seconds === null ? 'File không phải video MP4 hợp lệ' : null;
  }
}
