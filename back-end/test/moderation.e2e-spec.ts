import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomInt, randomUUID } from 'node:crypto';
import request, { type Response } from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { requireEnv } from '../src/env.js';
import { PrismaService } from '../src/infra/prisma.service.js';
import { StorageService } from '../src/infra/storage.service.js';
import { MailService } from '../src/mail/mail.service.js';
import { setupApp } from '../src/setup-app.js';
import { FakeStorage } from './fake-storage.js';

const FE_URL = requireEnv('FE_URL');
const PASSWORD = 'Password123!';
const randomIp = () => `10.${randomInt(256)}.${randomInt(256)}.${randomInt(1, 255)}`;
const randomEmail = () => `e2e-${randomUUID()}@example.com`;

type TestUser = { id: string; email: string; cookie: string };

describe('Kiểm duyệt (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const mail = {
    sendVerification: vi.fn(),
    sendResetPassword: vi.fn(),
    sendStaffInvite: vi.fn(),
    sendAccountLocked: vi.fn(),
    sendContentRemoved: vi.fn(),
    sendCourseReviewed: vi.fn(),
  };
  const emails: string[] = [];
  const spammerIds: string[] = [];
  let admin: TestUser;
  let teacher: TestUser;
  let student: TestUser;
  let learner: TestUser;
  let course: { id: string; slug: string };
  let post: { id: string };
  let c2Id: string;
  const extraIds: string[] = [];

  const call = (method: 'get' | 'post' | 'put' | 'delete', path: string, cookie?: string) => {
    const r = request(app.getHttpServer())[method](path).set('Origin', FE_URL).set('CF-Connecting-IP', randomIp());
    return cookie ? r.set('Cookie', cookie) : r;
  };
  const cookieOf = (res: Response) =>
    (res.headers['set-cookie'] as unknown as string[]).map((c) => c.split(';')[0]).join('; ');
  const signIn = (email: string, password: string) =>
    call('post', '/api/auth/sign-in/email').send({ email, password });
  const makeUser = async (role = 'student'): Promise<TestUser> => {
    const email = randomEmail();
    emails.push(email);
    await call('post', '/api/auth/sign-up/email').send({ name: 'E2E', email, password: PASSWORD }).expect(200);
    await prisma.user.update({ where: { email }, data: { emailVerified: true, role } });
    const res = await signIn(email, PASSWORD).expect(200);
    return { id: res.body.user.id as string, email, cookie: cookieOf(res) };
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(MailService)
      .useValue(mail)
      .overrideProvider(StorageService)
      .useValue(new FakeStorage())
      .compile();
    app = moduleRef.createNestApplication({ bodyParser: false });
    setupApp(app);
    await app.init();
    prisma = app.get(PrismaService);
    [admin, teacher, student, learner] = await Promise.all([makeUser('student,admin'), makeUser('student,instructor'), makeUser(), makeUser()]);
    const category = await prisma.category.findFirstOrThrow({ where: { parentId: { not: null } } });
    course = await prisma.course.create({
      data: { instructorId: teacher.id, title: 'E2E kiểm duyệt', slug: `e2e-mod-${randomUUID()}`, categoryId: category.id, status: 'published', publishedAt: new Date() },
    });
    post = await prisma.post.create({
      data: { authorId: teacher.id, title: 'E2E bài', slug: `e2e-post-${randomUUID()}`, status: 'published', publishedAt: new Date() },
    });
  }, 120_000);

  afterAll(async () => {
    const ids = [course?.id, post?.id, c2Id, ...extraIds].filter((x): x is string => !!x);
    await prisma?.contentReport.deleteMany({ where: { targetId: { in: ids } } });
    await prisma?.auditLog.deleteMany({ where: { targetId: { in: ids } } });
    if (course) {
      await prisma?.enrollment.deleteMany({ where: { courseId: course.id } });
      await prisma?.course.deleteMany({ where: { id: course.id } });
    }
    if (c2Id) await prisma?.course.deleteMany({ where: { id: c2Id } });
    if (post) await prisma?.post.deleteMany({ where: { id: post.id } });
    await prisma?.post.deleteMany({ where: { id: { in: extraIds } } });
    await prisma?.course.deleteMany({ where: { id: { in: extraIds } } });
    if (teacher) await prisma?.asset.deleteMany({ where: { ownerId: teacher.id } });
    if (teacher) await prisma?.notification.deleteMany({ where: { userId: teacher.id } });
    await prisma?.contentReport.deleteMany({ where: { reporterId: { in: spammerIds } } });
    await prisma?.user.deleteMany({ where: { email: { in: emails } } });
    await app?.close();
  }, 120_000);

  describe('gửi báo cáo', () => {
    it('khách → 401; tác giả tự báo → 403; không tồn tại → 404', async () => {
      await call('post', '/api/reports').send({ targetType: 'course', targetId: course.id, reason: 'spam' }).expect(401);
      await call('post', '/api/reports', teacher.cookie).send({ targetType: 'course', targetId: course.id, reason: 'spam' }).expect(403);
      await call('post', '/api/reports', student.cookie).send({ targetType: 'course', targetId: randomUUID(), reason: 'spam' }).expect(404);
    });

    it('admin không gửi được (tài khoản nghiệp vụ)', async () => {
      await call('post', '/api/reports', admin.cookie).send({ targetType: 'course', targetId: course.id, reason: 'spam' }).expect(403);
    });

    it('gửi được 1 lần; gửi lại khi còn mở → 409', async () => {
      await call('post', '/api/reports', student.cookie).send({ targetType: 'course', targetId: course.id, reason: 'copyright', detail: 'Chép từ kênh khác' }).expect(201);
      const res = await call('post', '/api/reports', student.cookie).send({ targetType: 'course', targetId: course.id, reason: 'spam' }).expect(409);
      expect(res.body.code).toBe('ALREADY_REPORTED');
    });

    it('quá 10 báo cáo/24 giờ → 429', async () => {
      const spammer = await makeUser();
      spammerIds.push(spammer.id);
      await prisma.contentReport.createMany({
        data: Array.from({ length: 10 }, () => ({ reporterId: spammer.id, targetType: 'post' as const, targetId: randomUUID(), reason: 'spam' as const, status: 'dismissed' as const })),
      });
      const res = await call('post', '/api/reports', spammer.cookie).send({ targetType: 'post', targetId: post.id, reason: 'spam' }).expect(429);
      expect(res.body.code).toBe('REPORT_LIMIT');
    });
  });

  describe('gỡ / đăng lại / bỏ qua', () => {
    it('học viên gọi route admin → 403', () =>
      call('post', `/api/admin/courses/${course.id}/remove`, student.cookie).send({ reason: 'x' }).expect(403));

    it('gỡ khoá: đóng báo cáo, khỏi catalog, học viên đã ghi danh vẫn vào học, có thông báo + mail + nhật ký', async () => {
      await prisma.enrollment.create({ data: { userId: learner.id, courseId: course.id } });
      await call('post', `/api/admin/courses/${course.id}/remove`, admin.cookie).send({ reason: 'Vi phạm bản quyền' }).expect(200);
      const c = await prisma.course.findUniqueOrThrow({ where: { id: course.id } });
      expect(c).toMatchObject({ status: 'unpublished', removedReason: 'Vi phạm bản quyền' });
      expect(await prisma.contentReport.count({ where: { targetId: course.id, status: 'open' } })).toBe(0);
      expect(await prisma.contentReport.count({ where: { targetId: course.id, status: 'resolved' } })).toBeGreaterThan(0);
      await call('get', `/api/courses/${course.slug}`).expect(404);
      await call('get', `/api/learn/${course.slug}`, learner.cookie).expect(200);
      expect(mail.sendContentRemoved).toHaveBeenCalledWith(teacher.email, expect.objectContaining({ kind: 'course' }));
      expect(await prisma.notification.count({ where: { userId: teacher.id, type: 'content_moderation' } })).toBe(1);
      expect(await prisma.auditLog.count({ where: { targetId: course.id, action: 'course_remove' } })).toBe(1);
      await call('post', `/api/admin/courses/${course.id}/remove`, admin.cookie).send({ reason: 'lần 2' }).expect(409);
    });

    it('đăng lại khoá → published, xoá lý do; đăng lại lần nữa → 409', async () => {
      await call('post', `/api/admin/courses/${course.id}/restore`, admin.cookie).expect(200);
      expect(await prisma.course.findUniqueOrThrow({ where: { id: course.id } })).toMatchObject({ status: 'published', removedReason: null, removedAt: null });
      await call('post', `/api/admin/courses/${course.id}/restore`, admin.cookie).expect(409);
    });

    it('gỡ bài blog qua URL cũ → removed + đóng báo cáo; mở lại → draft', async () => {
      await call('post', '/api/reports', student.cookie).send({ targetType: 'post', targetId: post.id, reason: 'spam' }).expect(201);
      const res = await call('post', `/api/admin/posts/${post.id}/remove`, admin.cookie).send({ reason: 'Spam' }).expect(200);
      expect(res.body).toEqual({ id: post.id, status: 'removed' });
      expect(await prisma.contentReport.count({ where: { targetId: post.id, status: 'resolved' } })).toBe(1);
      await call('post', `/api/admin/posts/${post.id}/restore`, admin.cookie).expect(200);
      expect((await prisma.post.findUniqueOrThrow({ where: { id: post.id } })).status).toBe('draft');
    });

    it('bỏ qua: báo cáo → dismissed; không còn báo cáo mở → 409', async () => {
      await prisma.post.update({ where: { id: post.id }, data: { status: 'published' } });
      const other = await makeUser();
      await call('post', '/api/reports', other.cookie).send({ targetType: 'post', targetId: post.id, reason: 'inaccurate' }).expect(201);
      await call('post', `/api/admin/reports/post/${post.id}/dismiss`, admin.cookie).expect(200);
      expect(await prisma.contentReport.count({ where: { targetId: post.id, status: 'open' } })).toBe(0);
      await call('post', `/api/admin/reports/post/${post.id}/dismiss`, admin.cookie).expect(409);
      await call('post', `/api/admin/reports/review/${post.id}/dismiss`, admin.cookie).expect(400);
    });
  });

  describe('hàng đợi admin', () => {
    it('hàng đợi gom theo đối tượng, đếm đúng, sắp theo số báo cáo', async () => {
      const category = await prisma.category.findFirstOrThrow({ where: { parentId: { not: null } } });
      const c2 = await prisma.course.create({
        data: { instructorId: teacher.id, title: 'E2E hàng đợi', slug: `e2e-mod-${randomUUID()}`, categoryId: category.id, status: 'published', publishedAt: new Date() },
      });
      c2Id = c2.id;
      await prisma.courseApproval.create({
        data: { courseId: c2.id, submittedById: teacher.id, status: 'approved', reviewedById: admin.id, reviewedAt: new Date() },
      });
      const [u1, u2] = await Promise.all([makeUser(), makeUser()]);
      for (const u of [u1, u2]) await call('post', '/api/reports', u.cookie).send({ targetType: 'course', targetId: c2.id, reason: 'spam' }).expect(201);
      type Row = { targetId: string; reportCount: number; lastReportedAt: string };
      let res = await call('get', '/api/admin/reports?tab=open&type=course', admin.cookie).expect(200);
      const pages = Math.ceil(res.body.total / res.body.pageSize);
      let row: Row | undefined = res.body.items.find((r: Row) => r.targetId === c2.id);
      for (let p = 2; !row && p <= pages; p++) {
        res = await call('get', `/api/admin/reports?tab=open&type=course&page=${p}`, admin.cookie).expect(200);
        row = res.body.items.find((r: Row) => r.targetId === c2.id);
      }
      expect(row).toBeDefined();
      const items: Row[] = res.body.items;
      for (let i = 1; i < items.length; i++) {
        const [a, b] = [items[i - 1], items[i]];
        expect(a.reportCount).toBeGreaterThanOrEqual(b.reportCount);
        if (a.reportCount === b.reportCount) expect(Date.parse(a.lastReportedAt)).toBeGreaterThanOrEqual(Date.parse(b.lastReportedAt));
      }
      expect(row).toMatchObject({ title: c2.title, reportCount: 2, topReason: 'spam', author: { id: teacher.id } });
      expect(res.body.openCounts.course).toBeGreaterThanOrEqual(1);
      const d = await call('get', `/api/admin/reports/course/${c2.id}`, admin.cookie).expect(200);
      expect(d.body.reports).toHaveLength(2);
      expect(d.body.target.author).toMatchObject({ id: teacher.id, locked: false, staff: false });
      expect(d.body.target.approvedBy).toMatchObject({ id: admin.id, at: expect.any(String) });
    });

    it('tab Đã gỡ liệt kê khoá đang bị gỡ', async () => {
      await call('post', `/api/admin/courses/${c2Id}/remove`, admin.cookie).send({ reason: 'Spam' }).expect(200);
      const res = await call('get', '/api/admin/reports?tab=removed&type=course', admin.cookie).expect(200);
      expect(res.body.items.find((r: { targetId: string }) => r.targetId === c2Id)).toMatchObject({ removedReason: 'Spam', status: 'unpublished' });
    });

    it('chi tiết đối tượng không tồn tại → 404; type sai → 400', async () => {
      await call('get', `/api/admin/reports/course/${randomUUID()}`, admin.cookie).expect(404);
      await call('get', `/api/admin/reports/review/${randomUUID()}`, admin.cookie).expect(400);
    });
  });

  describe('moderator xử lý báo cáo', () => {
    let mod: TestUser;
    let inScope: string;
    let outScope: string;
    let modPost: string;
    const openIds = async (type: 'course' | 'post', cookie: string) => {
      const ids: string[] = [];
      for (let page = 1; ; page++) {
        const { body } = await call('get', `/api/admin/reports?tab=open&type=${type}&page=${page}`, cookie).expect(200);
        ids.push(...body.items.map((r: { targetId: string }) => r.targetId));
        if (page * body.pageSize >= body.total) return { ids, count: body.openCounts[type] as number };
      }
    };

    beforeAll(async () => {
      mod = await makeUser('moderator');
      // Hai danh mục cấp 2 của cùng một danh mục cấp 1.
      const root = await prisma.category.findFirstOrThrow({
        where: { parentId: null, children: { some: {} } },
        select: { children: { take: 2, select: { id: true } } },
      });
      const [mine, sibling] = root.children.map((c) => c.id);
      await prisma.moderatorCategory.create({ data: { userId: mod.id, categoryId: mine } });
      const mk = async (categoryId: string) =>
        (await prisma.course.create({
          data: { instructorId: teacher.id, title: 'E2E phạm vi', slug: `e2e-mod-${randomUUID()}`, categoryId, status: 'published', publishedAt: new Date() },
        })).id;
      [inScope, outScope] = await Promise.all([mk(mine), mk(sibling)]);
      modPost = (await prisma.post.create({
        data: { authorId: teacher.id, title: 'E2E phạm vi', slug: `e2e-post-${randomUUID()}`, status: 'published', publishedAt: new Date() },
      })).id;
      extraIds.push(inScope, outScope, modPost);
      await prisma.contentReport.createMany({
        data: [
          ...[inScope, outScope].map((targetId) => ({ reporterId: learner.id, targetType: 'course' as const, targetId, reason: 'spam' as const })),
          { reporterId: learner.id, targetType: 'post' as const, targetId: modPost, reason: 'spam' as const },
        ],
      });
    }, 120_000);

    it('hàng đợi chỉ có khoá trong danh mục; admin vẫn thấy đủ', async () => {
      const seen = await openIds('course', mod.cookie);
      expect(seen.ids).toContain(inScope);
      expect(seen.ids).not.toContain(outScope);
      expect(seen.count).toBe(seen.ids.length);
      expect((await openIds('course', admin.cookie)).ids).toEqual(expect.arrayContaining([inScope, outScope]));
      expect((await openIds('post', mod.cookie)).ids).toContain(modPost);
    });

    it('khoá ngoài danh mục: xem, gỡ, bỏ qua đều 404 và không đổi gì', async () => {
      await call('get', `/api/admin/reports/course/${outScope}`, mod.cookie).expect(404);
      await call('post', `/api/admin/courses/${outScope}/remove`, mod.cookie).send({ reason: 'x' }).expect(404);
      await call('post', `/api/admin/reports/course/${outScope}/dismiss`, mod.cookie).expect(404);
      expect((await prisma.course.findUniqueOrThrow({ where: { id: outScope } })).status).toBe('published');
      expect(await prisma.contentReport.count({ where: { targetId: outScope, status: 'open' } })).toBe(1);
    });

    it('khoá trong danh mục: bỏ qua, gỡ được; đăng lại → 403', async () => {
      await call('get', `/api/admin/reports/course/${inScope}`, mod.cookie).expect(200);
      await call('post', `/api/admin/reports/course/${inScope}/dismiss`, mod.cookie).expect(200);
      await call('post', `/api/admin/courses/${inScope}/remove`, mod.cookie).send({ reason: 'Spam' }).expect(200);
      const removed = await call('get', '/api/admin/reports?tab=removed&type=course', mod.cookie).expect(200);
      expect(removed.body.items.map((r: { targetId: string }) => r.targetId)).toContain(inScope);
      await call('post', `/api/admin/courses/${inScope}/restore`, mod.cookie).expect(403);
      expect(await prisma.auditLog.count({ where: { targetId: inScope, actorId: mod.id } })).toBe(2);
    });

    it('bài viết: gỡ được; mở lại, khoá tác giả → 403', async () => {
      await call('get', `/api/admin/reports/post/${modPost}`, mod.cookie).expect(200);
      await call('post', `/api/admin/posts/${modPost}/remove`, mod.cookie).send({ reason: 'Spam' }).expect(200);
      await call('post', `/api/admin/posts/${modPost}/restore`, mod.cookie).expect(403);
      await call('post', `/api/admin/users/${teacher.id}/lock`, mod.cookie).send({ reason: 'x', duration: '7d' }).expect(403);
    });
  });

  describe('vòng gỡ rồi gửi duyệt lại', () => {
    it('đăng lại khi đang chờ duyệt → 409; duyệt xong → published, xoá lý do gỡ', async () => {
      const [cat, topic] = await Promise.all([
        prisma.category.findFirstOrThrow({ where: { parentId: { not: null } }, select: { id: true } }),
        prisma.topic.findFirstOrThrow({ select: { id: true } }),
      ]);
      const asset = await prisma.asset.create({
        data: { ownerId: teacher.id, kind: 'video', fileName: 'e2e.mp4', mimeType: 'video/mp4', sizeBytes: 1n, storageKey: `e2e/${randomUUID()}.mp4`, status: 'ready', durationSec: 400 },
      });
      const c = await prisma.course.create({
        data: {
          instructorId: teacher.id,
          title: 'E2E gửi duyệt lại',
          slug: `e2e-mod-${randomUUID()}`,
          subtitle: 'Phụ đề',
          description: Array(200).fill('từ').join(' '),
          level: 'beginner',
          categoryId: cat.id,
          thumbnailUrl: `${FakeStorage.PUBLIC}/t.jpg`,
          learningObjectives: ['a', 'b', 'c', 'd'],
          requirements: ['r'],
          targetAudience: ['t'],
          status: 'published',
          publishedAt: new Date(),
          topics: { create: { topicId: topic.id, isPrimary: true } },
          sections: { create: { title: 'S1', position: 0 } },
        },
        include: { sections: true },
      });
      extraIds.push(c.id);
      await prisma.curriculumItem.createMany({
        data: Array.from({ length: 5 }, (_, i) => ({
          sectionId: c.sections[0].id,
          courseId: c.id,
          type: 'lecture' as const,
          title: `Bài ${i + 1}`,
          position: i,
          isPublished: true,
          lectureKind: 'video' as const,
          videoAssetId: asset.id,
          durationSec: 400,
        })),
      });
      await call('post', `/api/admin/courses/${c.id}/remove`, admin.cookie).send({ reason: 'Vi phạm' }).expect(200);
      await call('post', `/api/instructor/courses/${c.id}/submit`, teacher.cookie).send({ copyrightConfirmed: true }).expect(200);
      await call('post', `/api/admin/courses/${c.id}/restore`, admin.cookie).expect(409);
      const approval = await prisma.courseApproval.findFirstOrThrow({ where: { courseId: c.id, status: 'pending' } });
      await call('post', `/api/admin/course-approvals/${approval.id}/approve`, admin.cookie).expect(200);
      expect(await prisma.course.findUniqueOrThrow({ where: { id: c.id } })).toMatchObject({ status: 'published', removedReason: null, removedAt: null });
    }, 120_000);
  });

  describe('tác giả xoá bài', () => {
    it('xoá bài đang có báo cáo mở → báo cáo đóng, bộ đếm hàng đợi giảm', async () => {
      const p = await prisma.post.create({ data: { authorId: teacher.id, title: 'E2E bài xoá', slug: `e2e-post-${randomUUID()}`, status: 'published', publishedAt: new Date() } });
      extraIds.push(p.id);
      await call('post', '/api/reports', student.cookie).send({ targetType: 'post', targetId: p.id, reason: 'spam' }).expect(201);
      const counts = async () => (await call('get', '/api/admin/reports?tab=open&type=post', admin.cookie).expect(200)).body.openCounts.post as number;
      const before = await counts();
      await call('delete', `/api/me/posts/${p.id}`, teacher.cookie).expect(204);
      expect(await counts()).toBe(before - 1);
    });
  });
  describe('hồ sơ vi phạm của tác giả', () => {
    let author: TestUser;
    let other: TestUser;
    let aCourse: { id: string; title: string };
    let aPost: { id: string; title: string };
    let cleanCourse: { id: string };
    let otherCourse: { id: string };
    const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000);
    const expected = {
      removed: { course: 1, post: 1 },
      reports: { total: 3, reporters: 2, open: 1, resolved: 1, dismissed: 1 },
      locks: { count: 0, lastAt: null },
    };

    beforeAll(async () => {
      [author, other] = await Promise.all([makeUser('student,instructor'), makeUser('student,instructor')]);
      const category = await prisma.category.findFirstOrThrow({ where: { parentId: { not: null } } });
      const mk = (instructorId: string, title: string) =>
        prisma.course.create({ data: { instructorId, title, slug: `e2e-rec-${randomUUID()}`, categoryId: category.id, status: 'published', publishedAt: new Date() } });
      [aCourse, cleanCourse, otherCourse] = await Promise.all([mk(author.id, 'E2E hồ sơ khoá'), mk(author.id, 'E2E hồ sơ sạch'), mk(other.id, 'E2E khoá người khác')]);
      aPost = await prisma.post.create({ data: { authorId: author.id, title: 'E2E hồ sơ bài', slug: `e2e-rec-${randomUUID()}`, status: 'published', publishedAt: new Date() } });
      extraIds.push(aCourse.id, cleanCourse.id, otherCourse.id, aPost.id, author.id, other.id);
      const rm = (action: 'course_remove' | 'post_remove', targetId: string, reason: string, h: number) =>
        prisma.auditLog.create({ data: { actorId: admin.id, action, targetId, data: { reason }, createdAt: hoursAgo(h) } });
      await rm('course_remove', aCourse.id, 'lần 1', 3);
      await rm('post_remove', aPost.id, 'bài vi phạm', 2);
      await rm('course_remove', aCourse.id, 'lần 2', 1);
      await prisma.contentReport.createMany({
        data: [
          { reporterId: student.id, targetType: 'course', targetId: aCourse.id, reason: 'spam', status: 'resolved' },
          { reporterId: learner.id, targetType: 'course', targetId: aCourse.id, reason: 'spam', status: 'dismissed' },
          { reporterId: student.id, targetType: 'post', targetId: aPost.id, reason: 'spam', status: 'open' },
        ],
      });
    }, 120_000);

    it('chi tiết báo cáo và trang người dùng cùng trả hồ sơ', async () => {
      const d = await call('get', `/api/admin/reports/course/${aCourse.id}`, admin.cookie).expect(200);
      expect(d.body.target.author.record).toEqual(expected);
      expect(typeof d.body.target.author.createdAt).toBe('string');
      const u = await call('get', `/api/admin/users/${author.id}`, admin.cookie).expect(200);
      expect(u.body.moderation).toEqual(expected);
    });

    it('tác giả là staff → record null', async () => {
      const p = await prisma.post.create({ data: { authorId: admin.id, title: 'E2E bài của admin', slug: `e2e-rec-${randomUUID()}`, status: 'published', publishedAt: new Date() } });
      extraIds.push(p.id);
      const d = await call('get', `/api/admin/reports/post/${p.id}`, admin.cookie).expect(200);
      expect(d.body.target.author).toMatchObject({ id: admin.id, staff: true, record: null });
    });

    it('danh sách gỡ: mỗi đối tượng 1 dòng, mới nhất trước, phân trang, moderator → 403', async () => {
      const r1 = await call('get', `/api/admin/users/${author.id}/removals?page=1`, admin.cookie).expect(200);
      expect(r1.body).toMatchObject({ total: 2, page: 1, pageSize: 10 });
      expect(r1.body.items).toHaveLength(2);
      expect(r1.body.items[0]).toMatchObject({ targetType: 'course', targetId: aCourse.id, title: aCourse.title, reason: 'lần 2' });
      expect(r1.body.items[1]).toMatchObject({ targetType: 'post', targetId: aPost.id, reason: 'bài vi phạm' });
      const r2 = await call('get', `/api/admin/users/${author.id}/removals?page=2`, admin.cookie).expect(200);
      expect(r2.body).toMatchObject({ items: [], total: 2, page: 2 });
      await call('get', `/api/admin/users/${author.id}/removals?page=0`, admin.cookie).expect(400);
      const moderator = await makeUser('student,moderator');
      await call('get', `/api/admin/users/${author.id}/removals`, moderator.cookie).expect(403);
    });

    it('khoá với căn cứ không hợp lệ → 400 INVALID_EVIDENCE', async () => {
      const lock = (evidence: unknown) =>
        call('post', `/api/admin/users/${author.id}/lock`, admin.cookie).send({ reason: 'Vi phạm nhiều lần', duration: '7d', evidence });
      for (const evidence of [
        [{ targetType: 'course', targetId: cleanCourse.id }],
        [{ targetType: 'course', targetId: otherCourse.id }],
        [{ targetType: 'post', targetId: aCourse.id }],
        [{ targetType: 'post', targetId: aCourse.id }, { targetType: 'course', targetId: aCourse.id }],
        [{ targetType: 'course', targetId: aCourse.id }, { targetType: 'post', targetId: aCourse.id }],
      ]) {
        const res = await lock(evidence).expect(400);
        expect(res.body.code).toBe('INVALID_EVIDENCE');
      }
      expect(await prisma.auditLog.count({ where: { targetId: author.id, action: 'user_lock' } })).toBe(0);
    });

    it('khoá với căn cứ hợp lệ → nhật ký có evidence; khoá không căn cứ vẫn được', async () => {
      await call('post', `/api/admin/users/${author.id}/lock`, admin.cookie)
        .send({ reason: 'Vi phạm nhiều lần', duration: '7d', evidence: [{ targetType: 'course', targetId: aCourse.id }, { targetType: 'post', targetId: aPost.id }, { targetType: 'course', targetId: aCourse.id }] })
        .expect(200);
      const log = await prisma.auditLog.findFirstOrThrow({ where: { targetId: author.id, action: 'user_lock' }, orderBy: { createdAt: 'desc' } });
      expect((log.data as { evidence: unknown[] }).evidence).toHaveLength(2);
      expect(log.data).toMatchObject({
        reason: 'Vi phạm nhiều lần',
        evidence: [{ targetType: 'course', targetId: aCourse.id, title: aCourse.title }, { targetType: 'post', targetId: aPost.id, title: aPost.title }],
      });
      const u = await call('get', `/api/admin/users/${author.id}`, admin.cookie).expect(200);
      expect(u.body.moderation.locks.count).toBe(1);
      expect(typeof u.body.moderation.locks.lastAt).toBe('string');
      await call('post', `/api/admin/users/${other.id}/lock`, admin.cookie).send({ reason: 'Không căn cứ', duration: '7d' }).expect(200);
      const l2 = await prisma.auditLog.findFirstOrThrow({ where: { targetId: other.id, action: 'user_lock' } });
      expect(l2.data).toMatchObject({ evidence: [] });
    });
  });
});
