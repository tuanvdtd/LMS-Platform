import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Prisma } from '@prisma/client';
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

type TestUser = { id: string; cookie: string };

describe('Request chen nhau quanh việc duyệt khoá (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const mail = { sendVerification: vi.fn(), sendResetPassword: vi.fn(), sendCourseReviewed: vi.fn() };
  const emails: string[] = [];
  let admin: TestUser;
  let admin2: TestUser;
  let mod: TestUser;
  let teacher: TestUser;
  let roots: { id: string; childId: string }[];

  const call = (method: 'get' | 'post' | 'put' | 'patch' | 'delete', path: string, cookie: string) =>
    request(app.getHttpServer())[method](path).set('Origin', FE_URL).set('CF-Connecting-IP', randomIp()).set('Cookie', cookie);
  const makeUser = async (role: string): Promise<TestUser> => {
    const email = `e2e-${randomUUID()}@example.com`;
    emails.push(email);
    const ip = randomIp();
    const post = (path: string, body: object) =>
      request(app.getHttpServer()).post(path).set('Origin', FE_URL).set('CF-Connecting-IP', ip).send(body).expect(200);
    await post('/api/auth/sign-up/email', { name: `E2E ${role}`, email, password: PASSWORD });
    await prisma.user.update({ where: { email }, data: { emailVerified: true, role } });
    const res = await post('/api/auth/sign-in/email', { email, password: PASSWORD });
    const cookie = (res.headers['set-cookie'] as unknown as string[]).map((c) => c.split(';')[0]).join('; ');
    return { id: res.body.user.id as string, cookie };
  };
  const makeCourse = (status: 'draft' | 'in_review') =>
    prisma.course.create({
      data: { instructorId: teacher.id, title: 'Tên gốc', slug: `e2e-race-${randomUUID()}`, categoryId: roots[0].childId, status, promoVideoUrl: 'https://cdn.test/p.mp4' },
    });
  const pendingCourse = async () => {
    const course = await makeCourse('in_review');
    const approval = await prisma.courseApproval.create({ data: { courseId: course.id, submittedById: teacher.id } });
    return { courseId: course.id, approvalId: approval.id };
  };

  // Giữ khoá dòng cho tới khi đủ số request cùng đứng chờ rồi mới commit → thứ tự chen nhau cố định, không nhờ may rủi.
  const interleave = async (hold: (tx: Prisma.TransactionClient) => Promise<unknown>, start: () => PromiseLike<Response>[]) => {
    let results!: Promise<Response[]>;
    await prisma.$transaction(
      async (tx) => {
        await hold(tx);
        const [{ pid }] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`;
        const requests = start();
        results = Promise.all(requests);
        results.catch(() => undefined);
        await vi.waitFor(
          async () => {
            // Người chờ thứ hai có thể bị chặn bởi người chờ thứ nhất chứ không phải bởi transaction này.
            const [{ waiting }] = await prisma.$queryRaw<{ waiting: number }[]>`
              SELECT count(*)::int AS waiting FROM pg_stat_activity a
              WHERE ${pid}::int = ANY(pg_blocking_pids(a.pid))
                 OR EXISTS (SELECT 1 FROM unnest(pg_blocking_pids(a.pid)) b WHERE ${pid}::int = ANY(pg_blocking_pids(b)))`;
            expect(waiting).toBe(requests.length);
          },
          { timeout: 20_000, interval: 50 },
        );
      },
      { maxWait: 10_000, timeout: 30_000 },
    );
    return results;
  };
  const codes = (rs: Response[]) => rs.map((r) => r.status).sort((a, b) => a - b);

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
    [admin, admin2, mod, teacher] = await Promise.all([
      makeUser('admin'),
      makeUser('admin'),
      makeUser('moderator'),
      makeUser('student,instructor'),
    ]);
    const rows = await prisma.category.findMany({
      where: { parentId: null, children: { some: {} } },
      take: 3,
      select: { id: true, children: { take: 1, select: { id: true } } },
    });
    roots = rows.map((r) => ({ id: r.id, childId: r.children[0].id }));
    await prisma.moderatorProfile.create({ data: { userId: mod.id, contactEmail: 'mod@example.com' } });
    await prisma.moderatorCategory.create({ data: { userId: mod.id, categoryId: roots[0].childId } });
  }, 120_000);

  afterAll(async () => {
    if (teacher) {
      await prisma?.course.deleteMany({ where: { instructorId: teacher.id } });
      await prisma?.asset.deleteMany({ where: { ownerId: teacher.id } });
    }
    await prisma?.user.deleteMany({ where: { email: { in: emails } } });
    await app?.close();
  }, 120_000);

  it('admin duyệt và moderator từ chối cùng lúc → đúng một người thành công, một thông báo, một thư', async () => {
    const { courseId, approvalId } = await pendingCourse();
    mail.sendCourseReviewed.mockClear();
    const base = `/api/admin/course-approvals/${approvalId}`;
    const rs = await interleave(
      (tx) => tx.$queryRaw`SELECT 1 FROM course_approvals WHERE id = ${approvalId}::uuid FOR UPDATE`,
      () => [call('post', `${base}/approve`, admin.cookie), call('post', `${base}/reject`, mod.cookie).send({ reason: 'Thiếu nội dung' })],
    );
    expect(codes(rs)).toEqual([200, 409]);
    expect(rs.find((r) => r.status === 409)!.body.code).toBe('ALREADY_REVIEWED');

    const [approval, course, notes] = await Promise.all([
      prisma.courseApproval.findUniqueOrThrow({ where: { id: approvalId } }),
      prisma.course.findUniqueOrThrow({ where: { id: courseId } }),
      prisma.notification.count({ where: { userId: teacher.id, data: { path: ['approvalId'], equals: approvalId } } }),
    ]);
    const approved = rs[0].status === 200;
    expect(approval).toMatchObject({ status: approved ? 'approved' : 'rejected', reviewedById: approved ? admin.id : mod.id });
    expect(course.status).toBe(approved ? 'published' : 'draft');
    expect(notes).toBe(1);
    expect(mail.sendCourseReviewed).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['thông tin khoá', (id: string) => call('patch', `/api/instructor/courses/${id}`, teacher.cookie).send({ title: 'Tên mới' })],
    ['giáo trình', (id: string) => call('post', `/api/instructor/courses/${id}/sections`, teacher.cookie).send({ title: 'Phần mới' })],
    ['video giới thiệu', (id: string) => call('delete', `/api/instructor/courses/${id}/promo-video`, teacher.cookie)],
  ])('sửa %s đúng lúc khoá được gửi duyệt → 409, nội dung giữ nguyên', async (_, edit) => {
    const course = await makeCourse('draft');
    const [res] = await interleave(
      (tx) => tx.course.update({ where: { id: course.id }, data: { status: 'in_review' } }),
      () => [edit(course.id)],
    );
    const after = await prisma.course.findUniqueOrThrow({ where: { id: course.id }, include: { sections: true } });
    expect(after).toMatchObject({ status: 'in_review', title: 'Tên gốc', promoVideoUrl: 'https://cdn.test/p.mp4', sections: [] });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('COURSE_LOCKED');
  });

  it('xoá bài giảng đúng lúc gửi duyệt → 400, khoá vẫn là bản nháp', async () => {
    const { id } = await makeCourse('draft');
    const topic = await prisma.topic.findFirstOrThrow({ select: { id: true } });
    const asset = await prisma.asset.create({
      data: {
        ownerId: teacher.id,
        kind: 'video',
        fileName: 'e2e.mp4',
        mimeType: 'video/mp4',
        sizeBytes: 1n,
        storageKey: `e2e/${randomUUID()}.mp4`,
        status: 'ready',
        durationSec: 600,
      },
    });
    const { sections } = await prisma.course.update({
      where: { id },
      data: {
        subtitle: 'Phụ đề',
        description: Array(200).fill('từ').join(' '),
        level: 'beginner',
        thumbnailUrl: `${FakeStorage.PUBLIC}/t.jpg`,
        learningObjectives: ['a', 'b', 'c', 'd'],
        requirements: ['r'],
        targetAudience: ['t'],
        topics: { create: { topicId: topic.id, isPrimary: true } },
        sections: { create: { title: 'S1', position: 0 } },
      },
      include: { sections: true },
    });
    await prisma.curriculumItem.createMany({
      data: Array.from({ length: 5 }, (_, i) => ({
        sectionId: sections[0].id,
        courseId: id,
        type: 'lecture' as const,
        title: `Bài ${i + 1}`,
        position: i,
        isPublished: true,
        lectureKind: 'video' as const,
        videoAssetId: asset.id,
        durationSec: 600,
      })),
    });
    const checklist = await call('get', `/api/instructor/courses/${id}`, teacher.cookie).expect(200);
    expect(checklist.body.checklist.every((c: { done: boolean }) => c.done)).toBe(true);

    const [res] = await interleave(
      async (tx) => {
        await tx.$queryRaw`SELECT 1 FROM courses WHERE id = ${id}::uuid FOR UPDATE`;
        await tx.curriculumItem.deleteMany({ where: { courseId: id, position: 4 } });
      },
      () => [call('post', `/api/instructor/courses/${id}/submit`, teacher.cookie).send({ copyrightConfirmed: true })],
    );
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('CHECKLIST_INCOMPLETE');
    const after = await prisma.course.findUniqueOrThrow({ where: { id }, include: { approvals: true } });
    expect(after).toMatchObject({ status: 'draft', approvals: [] });
  }, 60_000);

  it('hai người nhận duyệt cùng lúc → chỉ một người giữ; người kia vẫn duyệt được', async () => {
    const { approvalId } = await pendingCourse();
    const base = `/api/admin/course-approvals/${approvalId}`;
    const [a, b] = await interleave(
      (tx) => tx.$queryRaw`SELECT 1 FROM course_approvals WHERE id = ${approvalId}::uuid FOR UPDATE`,
      () => [call('post', `${base}/claim`, admin.cookie), call('post', `${base}/claim`, mod.cookie)],
    );
    expect(codes([a, b])).toEqual([200, 409]);
    const [won, lost, winner, loser] = a.status === 200 ? [a, b, admin, mod] : [b, a, mod, admin];
    expect(won.body.approval.claim.user.id).toBe(winner.id);
    expect(lost.body.code).toBe('ALREADY_CLAIMED');
    await call('post', `${base}/reject`, loser.cookie).send({ reason: 'Thiếu nội dung' }).expect(200);
  });

  it('hai admin sửa danh mục của một moderator cùng lúc → còn đúng tập của một người', async () => {
    const path = `/api/admin/moderators/${mod.id}/categories`;
    const rs = await interleave(
      (tx) => tx.$queryRaw`SELECT 1 FROM moderator_categories WHERE "userId" = ${mod.id}::uuid FOR UPDATE`,
      () => [
        call('put', path, admin.cookie).send({ categoryIds: [roots[1].childId] }),
        call('put', path, admin2.cookie).send({ categoryIds: [roots[2].childId] }),
      ],
    );
    expect(codes(rs)).toEqual([200, 200]);
    const left = await prisma.moderatorCategory.findMany({ where: { userId: mod.id }, select: { categoryId: true } });
    expect(left).toHaveLength(1);
    expect([roots[1].childId, roots[2].childId]).toContain(left[0].categoryId);
  });
});
