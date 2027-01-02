import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomInt, randomUUID } from 'node:crypto';
import request, { type Response } from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { requireEnv } from '../src/env.js';
import { PrismaService } from '../src/infra/prisma.service.js';
import { RedisService } from '../src/infra/redis.js';
import { StorageService } from '../src/infra/storage.service.js';
import { MailService } from '../src/mail/mail.service.js';
import { setupApp } from '../src/setup-app.js';
import { FakeStorage } from './fake-storage.js';

const FE_URL = requireEnv('FE_URL');
const PASSWORD = 'Password123!';
// Rate limit của Better Auth nằm ở Redis, sống qua các lần chạy → mỗi request một IP (xem auth.e2e-spec).
const randomIp = () => `10.${randomInt(256)}.${randomInt(256)}.${randomInt(1, 255)}`;

type TestUser = { id: string; cookie: string };

describe('Instructor courses (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const emails: string[] = [];
  const storage = new FakeStorage();
  let alice: TestUser; // học viên, tự bật vai trò qua become-instructor
  let bob: TestUser; // giảng viên khác
  let student: TestUser;

  const call = (method: 'get' | 'post' | 'patch' | 'delete', path: string, cookie?: string) => {
    const r = request(app.getHttpServer())
      [method](path)
      .set('Origin', FE_URL)
      .set('CF-Connecting-IP', randomIp());
    return cookie ? r.set('Cookie', cookie) : r;
  };
  const cookieOf = (res: Response) =>
    (res.headers['set-cookie'] as unknown as string[]).map((c) => c.split(';')[0]).join('; ');
  // Đăng ký → đánh dấu đã xác minh (+ role) thẳng DB trước khi có session → đăng nhập.
  const makeUser = async (role = 'student'): Promise<TestUser> => {
    const email = `e2e-${randomUUID()}@example.com`;
    emails.push(email);
    await call('post', '/api/auth/sign-up/email').send({ name: 'E2E', email, password: PASSWORD }).expect(200);
    await prisma.user.update({ where: { email }, data: { emailVerified: true, role } });
    const res = await call('post', '/api/auth/sign-in/email').send({ email, password: PASSWORD }).expect(200);
    return { id: res.body.user.id as string, cookie: cookieOf(res) };
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(MailService)
      .useValue({ sendVerification: vi.fn(), sendResetPassword: vi.fn() })
      .overrideProvider(StorageService)
      .useValue(storage)
      .compile();
    app = moduleRef.createNestApplication({ bodyParser: false });
    setupApp(app);
    await app.init();
    prisma = app.get(PrismaService);
    await vi.waitFor(() => expect(app.get(RedisService).status).toBe('ready'));
    [alice, bob, student] = await Promise.all([makeUser(), makeUser('student,instructor'), makeUser()]);
  });

  // Dọn: course trước (FK instructor Restrict; section/item/course_topics cascade), user sau.
  afterAll(async () => {
    const ids = [alice, bob, student].filter(Boolean).map((u) => u.id);
    await prisma?.course.deleteMany({ where: { instructorId: { in: ids } } });
    await prisma?.asset.deleteMany({ where: { ownerId: { in: ids } } });
    await prisma?.user.deleteMany({ where: { email: { in: emails } } });
    await app?.close();
  });

  describe('POST /api/me/become-instructor', () => {
    it('chưa đăng nhập → 401', () => call('post', '/api/me/become-instructor').expect(401));

    it('gọi 2 lần → role chứa instructor đúng một lần; /api/me thấy ngay (cache Redis được làm mới)', async () => {
      await call('post', '/api/me/become-instructor', alice.cookie).expect(200);
      const res = await call('post', '/api/me/become-instructor', alice.cookie).expect(200);
      expect(res.body.role).toBe('student,instructor');
      const me = await call('get', '/api/me', alice.cookie).expect(200);
      expect(me.body.role).toBe('student,instructor');
      const db = await prisma.user.findUniqueOrThrow({ where: { id: alice.id } });
      expect(db.role).toBe('student,instructor');
    });

    it('ngay sau đó, cùng cookie → GET /api/instructor/courses 200 (guard thấy role mới)', () =>
      call('get', '/api/instructor/courses', alice.cookie).expect(200));
  });

  describe('/api/instructor/courses', () => {
    let courseId: string;
    const url = () => `/api/instructor/courses/${courseId}`;
    const topicRows = () =>
      prisma.courseTopic.findMany({ where: { courseId }, select: { topicId: true, isPrimary: true }, orderBy: { topicId: 'asc' } });
    type Err = { path: string[]; message: string };

    it('học viên → 403', () => call('get', '/api/instructor/courses', student.cookie).expect(403));

    it('tạo khoá → 201 {id}; DB có section + lecture mặc định, slug từ tiêu đề', async () => {
      const res = await call('post', '/api/instructor/courses', alice.cookie)
        .send({ title: '  Lập trình React cơ bản ' })
        .expect(201);
      expect(Object.keys(res.body)).toEqual(['id']);
      courseId = res.body.id;
      const course = await prisma.course.findUniqueOrThrow({
        where: { id: courseId },
        include: { sections: { include: { items: true } } },
      });
      expect(course).toMatchObject({
        title: 'Lập trình React cơ bản',
        status: 'draft',
        instructorId: alice.id,
        categoryId: null,
        level: null,
      });
      expect(course.slug).toMatch(/^lap-trinh-react-co-ban-[a-z0-9]{6}$/);
      expect(course.sections).toHaveLength(1);
      expect(course.sections[0]).toMatchObject({ title: 'Giới thiệu', position: 1 });
      expect(course.sections[0].items).toHaveLength(1);
      expect(course.sections[0].items[0]).toMatchObject({
        courseId,
        type: 'lecture',
        title: 'Giới thiệu',
        position: 1,
        isPublished: false,
        lectureKind: null,
      });
    });

    it('tên chỉ có khoảng trắng / quá 60 ký tự → 400 path title', async () => {
      const res = await call('post', '/api/instructor/courses', alice.cookie).send({ title: '   ' }).expect(400);
      expect(res.body).toMatchObject({ statusCode: 400, message: 'Dữ liệu không hợp lệ' });
      expect((res.body.errors as Err[]).map((e) => e.path)).toEqual([['title']]);
      await call('post', '/api/instructor/courses', alice.cookie).send({ title: 'x'.repeat(61) }).expect(400);
    });

    it('danh sách chỉ có khoá của mình, kèm progress', async () => {
      const other = await call('post', '/api/instructor/courses', bob.cookie).send({ title: 'Khoá của Bob' }).expect(201);
      const { body } = await call('get', '/api/instructor/courses', alice.cookie).expect(200);
      const list = (body as { items: { id: string }[] }).items;
      expect(body.counts.draft).toBeGreaterThanOrEqual(1);
      const found = (await call('get', `/api/instructor/courses?q=${encodeURIComponent('lap trinh react')}`, alice.cookie).expect(200)).body;
      expect((found.items as { id: string }[]).map((c) => c.id)).toContain(courseId);
      const options = (await call('get', '/api/instructor/courses/options', alice.cookie).expect(200)).body as { id: string }[];
      expect(options.map((c) => c.id)).toContain(courseId);
      expect(options.map((c) => c.id)).not.toContain(other.body.id);
      expect(list.map((c) => c.id)).toContain(courseId);
      expect(list.map((c) => c.id)).not.toContain(other.body.id);
      expect(list.find((c) => c.id === courseId)).toEqual({
        id: courseId,
        slug: expect.any(String),
        title: 'Lập trình React cơ bản',
        status: 'draft',
        publishedAt: null,
        thumbnailUrl: null,
        updatedAt: expect.any(String),
        progress: { done: 0, total: 3 },
        enrollmentCount: 0,
        ratingAvg: 0,
        ratingCount: 0,
        lastReview: null,
      });
    });

    it('GET chi tiết: đúng shape CourseDetail, checklist 3 mục', async () => {
      const { body } = await call('get', url(), alice.cookie).expect(200);
      expect(Object.keys(body).sort()).toEqual(
        [
          'id', 'slug', 'status', 'title', 'subtitle', 'description', 'language', 'level',
          'thumbnailUrl', 'promoVideoUrl', 'learningObjectives', 'requirements', 'targetAudience',
          'category', 'topics', 'domains', 'updatedAt', 'checklist', 'priceAmount', 'publishedAt', 'lastReview',
          'removedReason', 'removedAt', 'enrollmentCount',
        ].sort(),
      );
      expect(body).toMatchObject({ id: courseId, language: 'vi', category: null, topics: [], learningObjectives: [] });
      expect(body.checklist.map((i: { key: string }) => i.key)).toEqual(['goals', 'curriculum', 'basics']);
      expect(body.checklist[2].missing.map((m: { anchor: string }) => m.anchor)).toEqual([
        'subtitle', 'description', 'level', 'category', 'topic', 'thumbnail',
      ]);
    });

    it('PATCH hợp lệ → CourseDetail với checklist mới; bỏ phần tử rỗng; trim', async () => {
      const { body } = await call('patch', url(), alice.cookie)
        .send({
          learningObjectives: ['Hiểu JSX', 'Viết component', '   ', 'Dùng hooks', 'Gọi API'],
          requirements: ['Biết JavaScript'],
          targetAudience: ['Người mới học React'],
          subtitle: '  Từ số 0  ',
          level: 'beginner',
        })
        .expect(200);
      await call('patch', url(), alice.cookie).send({ track: 'frontend' }).expect(400);
      expect(body.learningObjectives).toEqual(['Hiểu JSX', 'Viết component', 'Dùng hooks', 'Gọi API']);
      expect(body.subtitle).toBe('Từ số 0');
      expect(body.checklist[0]).toEqual({ key: 'goals', done: true, missing: [] });
      expect(body.checklist[2].missing.map((m: { anchor: string }) => m.anchor)).toEqual([
        'description', 'category', 'topic', 'thumbnail',
      ]);
      const again = await call('patch', url(), alice.cookie).send({ subtitle: '' }).expect(200);
      expect(again.body.subtitle).toBeNull();
    });

    it('PATCH sai → 400 có path cho từng trường; trường lạ bị chặn (strict)', async () => {
      const res = await call('patch', url(), alice.cookie)
        .send({ title: '', level: 'expert', learningObjectives: ['x'.repeat(161)], language: 'fr' })
        .expect(400);
      const paths = (res.body.errors as Err[]).map((e) => e.path.join('.'));
      expect(paths).toEqual(expect.arrayContaining(['title', 'level', 'learningObjectives.0', 'language']));
      await call('patch', url(), alice.cookie).send({ welcomeMessage: 'hi' }).expect(400);
    });

    it('category cấp 1 / không tồn tại → 400 path categoryId; cấp 2 → OK, trả kèm parent', async () => {
      const root = await prisma.category.findFirstOrThrow({ where: { parentId: null, children: { some: {} } } });
      const leaf = await prisma.category.findFirstOrThrow({ where: { parentId: root.id } });
      const bad = await call('patch', url(), alice.cookie).send({ categoryId: root.id }).expect(400);
      expect(bad.body.errors).toEqual([{ path: ['categoryId'], message: expect.any(String) }]);
      await call('patch', url(), alice.cookie).send({ categoryId: randomUUID() }).expect(400);
      const ok = await call('patch', url(), alice.cookie).send({ categoryId: leaf.id }).expect(200);
      expect(ok.body.category).toEqual({
        id: leaf.id,
        slug: leaf.slug,
        name: leaf.name,
        parent: { id: root.id, slug: root.slug, name: root.name },
      });
      // Đã từng xuất bản: đổi hoặc bỏ thể loại bị chặn, gửi lại đúng giá trị cũ vẫn lưu được.
      await prisma.course.update({ where: { id: courseId }, data: { publishedAt: new Date() } });
      const other = await prisma.category.findFirstOrThrow({ where: { parentId: { not: null }, id: { not: leaf.id } } });
      for (const categoryId of [other.id, null]) {
        const locked = await call('patch', url(), alice.cookie).send({ categoryId }).expect(409);
        expect(locked.body.code).toBe('CATEGORY_LOCKED');
      }
      await call('patch', url(), alice.cookie).send({ categoryId: leaf.id }).expect(200);
      await prisma.course.update({ where: { id: courseId }, data: { publishedAt: null } });
      const cleared = await call('patch', url(), alice.cookie).send({ categoryId: null }).expect(200);
      expect(cleared.body.category).toBeNull();
    }, 60_000);

    it('lưu topics → thay cả bộ, đúng 1 primary, primary đứng đầu; không gửi topics thì giữ nguyên', async () => {
      const [t1, t2, t3] = await prisma.topic.findMany({ take: 3, orderBy: { slug: 'asc' } });
      const ref = (t: typeof t1, isPrimary: boolean) => ({ id: t.id, slug: t.slug, name: t.name, isPrimary });
      const sorted = <T extends { topicId: string }>(rows: T[]) => [...rows].sort((a, b) => a.topicId.localeCompare(b.topicId));

      const res = await call('patch', url(), alice.cookie)
        .send({ topics: [{ id: t1.id, isPrimary: false }, { id: t2.id, isPrimary: true }, { id: t3.id, isPrimary: false }] })
        .expect(200);
      expect(res.body.topics).toHaveLength(3);
      expect(res.body.topics[0]).toEqual(ref(t2, true));
      expect(res.body.topics).toEqual(expect.arrayContaining([ref(t1, false), ref(t3, false)]));
      expect(res.body.checklist[2].missing.map((m: { anchor: string }) => m.anchor)).not.toContain('topic');
      expect(await topicRows()).toEqual(
        sorted([{ topicId: t1.id, isPrimary: false }, { topicId: t2.id, isPrimary: true }, { topicId: t3.id, isPrimary: false }]),
      );

      // Bộ mới: bớt t2, đổi primary sang t3 → DB khớp đúng bộ mới.
      await call('patch', url(), alice.cookie)
        .send({ topics: [{ id: t1.id, isPrimary: false }, { id: t3.id, isPrimary: true }] })
        .expect(200);
      const expected = sorted([{ topicId: t1.id, isPrimary: false }, { topicId: t3.id, isPrimary: true }]);
      expect(await topicRows()).toEqual(expected);

      // PATCH không có topics → giữ nguyên.
      await call('patch', url(), alice.cookie).send({ subtitle: 'Từ số 0' }).expect(200);
      expect(await topicRows()).toEqual(expected);

      // [] → bỏ hết, checklist báo thiếu.
      const cleared = await call('patch', url(), alice.cookie).send({ topics: [] }).expect(200);
      expect(cleared.body.topics).toEqual([]);
      expect(await topicRows()).toEqual([]);
      expect(cleared.body.checklist[2].missing).toContainEqual({ message: 'Chưa chọn chủ đề', anchor: 'topic' });
    }, 60_000);

    it('domainIds: chỉ nhận phần thuộc chủ đề của khoá; bỏ chủ đề thì bỏ luôn phần của nó', async () => {
      const [t1, t2, t3] = await prisma.topic.findMany({ take: 3, orderBy: { slug: 'asc' } });
      const mk = (topicId: string, name: string, position: number) => prisma.skillDomain.create({ data: { topicId, name, position } });
      const [b, a, c, foreign] = await Promise.all([mk(t1.id, 'e2e B', 901), mk(t1.id, 'e2e A', 900), mk(t2.id, 'e2e C', 902), mk(t3.id, 'e2e D', 903)]);
      const names = (res: { body: { domains: { name: string }[] } }) => res.body.domains.map((d) => d.name);
      const patch = (payload: object) => call('patch', url(), alice.cookie).send(payload);
      try {
        const topics = [{ id: t1.id, isPrimary: true }, { id: t2.id, isPrimary: false }];
        const saved = await patch({ topics, domainIds: [b.id, a.id, c.id] }).expect(200);
        expect(names(saved)).toEqual(['e2e A', 'e2e B', 'e2e C']);
        expect(saved.body.domains[0]).toEqual({ id: a.id, name: 'e2e A', topicId: t1.id });
        expect(names(await patch({ subtitle: 'Không đụng phần' }).expect(200))).toHaveLength(3);

        const bad = await patch({ domainIds: [a.id, foreign.id] }).expect(400);
        expect((bad.body.errors as Err[]).map((e) => e.path)).toEqual([['domainIds']]);
        await patch({ domainIds: [a.id, a.id] }).expect(400);

        expect(names(await patch({ topics: [{ id: t2.id, isPrimary: true }] }).expect(200))).toEqual(['e2e C']);
        expect(names(await patch({ domainIds: [] }).expect(200))).toEqual([]);

        const options = await call('get', `/api/topics/${t1.id}/domains`, alice.cookie).expect(200);
        expect(options.body.slice(-2)).toEqual([{ id: a.id, name: 'e2e A' }, { id: b.id, name: 'e2e B' }]);
        expect((await call('get', '/api/topics/khong-phai-id/domains', alice.cookie).expect(200)).body).toEqual([]);
      } finally {
        await prisma.skillDomain.deleteMany({ where: { id: { in: [a.id, b.id, c.id, foreign.id] } } });
      }
    }, 60_000);

    it('topics sai → 400 path topics; DB không đổi', async () => {
      const [t1, t2, t3, t4] = await prisma.topic.findMany({ take: 4, orderBy: { slug: 'asc' } });
      await call('patch', url(), alice.cookie).send({ topics: [{ id: t1.id, isPrimary: true }] }).expect(200);
      const bad = [
        [t1, t2, t3, t4].map((t, i) => ({ id: t.id, isPrimary: i === 0 })), // quá 3
        [{ id: t1.id, isPrimary: true }, { id: t1.id, isPrimary: false }], // trùng
        [{ id: t1.id, isPrimary: false }, { id: t2.id, isPrimary: false }], // 0 primary
        [{ id: t1.id, isPrimary: true }, { id: t2.id, isPrimary: true }], // 2 primary
        [{ id: randomUUID(), isPrimary: true }], // không tồn tại
      ];
      for (const topics of bad) {
        const res = await call('patch', url(), alice.cookie).send({ topics }).expect(400);
        expect((res.body.errors as Err[]).map((e) => e.path)).toEqual([['topics']]);
      }
      expect(await topicRows()).toEqual([{ topicId: t1.id, isPrimary: true }]);
    }, 60_000);

    it('giảng viên khác / id không tồn tại / id sai định dạng → 404', async () => {
      await call('get', url(), bob.cookie).expect(404);
      await call('patch', url(), bob.cookie).send({ title: 'Cướp khoá' }).expect(404);
      await call('get', `/api/instructor/courses/${randomUUID()}`, alice.cookie).expect(404);
      await call('get', '/api/instructor/courses/abc', alice.cookie).expect(404);
    });

    it('khoá in_review → PATCH 409 COURSE_LOCKED; GET vẫn đọc được', async () => {
      await prisma.course.update({ where: { id: courseId }, data: { status: 'in_review' } });
      const res = await call('patch', url(), alice.cookie).send({ title: 'Mới' }).expect(409);
      expect(res.body).toMatchObject({ statusCode: 409, code: 'COURSE_LOCKED' });
      await call('get', url(), alice.cookie).expect(200);
      await prisma.course.update({ where: { id: courseId }, data: { status: 'draft' } });
    });

    // Xoá khoá dùng chung của cả describe nên phải đứng cuối.
    it('DELETE: chỉ chủ khoá, chỉ bản nháp chưa từng xuất bản; nội dung xoá theo, file Thư viện còn lại', async () => {
      await call('delete', url(), bob.cookie).expect(404);
      await call('delete', '/api/instructor/courses/abc', alice.cookie).expect(404);
      const blocked = [
        { status: 'in_review' as const, publishedAt: null },
        { status: 'unpublished' as const, publishedAt: new Date() },
        { status: 'draft' as const, publishedAt: new Date() }, // từng bán, bị gỡ rồi đưa về nháp
      ];
      for (const data of blocked) {
        await prisma.course.update({ where: { id: courseId }, data });
        const res = await call('delete', url(), alice.cookie).expect(409);
        expect(res.body.code).toBe('COURSE_NOT_DELETABLE');
      }

      const thumbnail = `thumbnails/${alice.id}/${randomUUID()}.png`;
      const promo = `promos/${alice.id}/${randomUUID()}.mp4`;
      for (const key of [thumbnail, promo]) storage.put('public', key, Buffer.from('x'));
      await prisma.course.update({
        where: { id: courseId },
        data: {
          status: 'draft',
          publishedAt: null,
          thumbnailUrl: storage.publicUrl(thumbnail),
          promoVideoUrl: storage.publicUrl(promo),
        },
      });
      const section = await prisma.section.findFirstOrThrow({ where: { courseId }, include: { items: true } });
      const lectureId = section.items[0].id;
      const asset = await prisma.asset.create({
        data: { ownerId: alice.id, kind: 'video', fileName: 'e2e.mp4', mimeType: 'video/mp4', sizeBytes: 1, storageKey: `e2e/${randomUUID()}`, status: 'ready' },
      });
      await prisma.curriculumItem.update({
        where: { id: lectureId },
        data: { lectureKind: 'video', videoAssetId: asset.id, resources: { create: { assetId: asset.id, title: 'Tài liệu', position: 1 } } },
      });
      const item = { courseId, sectionId: section.id };
      await prisma.curriculumItem.create({
        data: {
          ...item,
          type: 'quiz',
          title: 'Quiz',
          position: 2,
          quiz: { create: { courseId, questions: { create: { position: 1, type: 'single_choice', stem: '?', relatedItemId: lectureId } } } },
        },
      });
      const exerciseItem = await prisma.curriculumItem.create({ data: { ...item, type: 'coding_exercise', title: 'Bài code', position: 3 } });
      await prisma.exercise.create({
        data: { courseId, itemId: exerciseItem.id, relatedItemId: lectureId, instructions: 'x', languages: ['python'] },
      });
      await prisma.courseApproval.create({ data: { courseId, submittedById: alice.id, status: 'rejected' } });

      await call('delete', url(), alice.cookie).expect(204);
      await call('get', url(), alice.cookie).expect(404);
      await call('delete', url(), alice.cookie).expect(404);
      expect(await prisma.section.count({ where: { courseId } })).toBe(0);
      expect(await prisma.curriculumItem.count({ where: { courseId } })).toBe(0);
      expect(await prisma.asset.count({ where: { id: asset.id } })).toBe(1);
      expect(storage.has('public', thumbnail)).toBe(false);
      expect(storage.has('public', promo)).toBe(false);
    }, 120_000);
  });
});
