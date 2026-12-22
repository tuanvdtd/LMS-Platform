import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomInt, randomUUID } from 'node:crypto';
import type Stripe from 'stripe';
import request, { type Response } from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { StripeGateway } from '../src/checkout/stripe.gateway.js';
import { requireEnv } from '../src/env.js';
import { PrismaService } from '../src/infra/prisma.service.js';
import { MailService } from '../src/mail/mail.service.js';
import { setupApp } from '../src/setup-app.js';
import { FakeStripe, signedEvent } from './fake-stripe.js';

const FE_URL = requireEnv('FE_URL');
const PASSWORD = 'Password123!';
const DAY = 86_400_000;
const T = 120_000;
const randomIp = () => `10.${randomInt(256)}.${randomInt(256)}.${randomInt(1, 255)}`;

type TestUser = { id: string; email: string; cookie: string };

describe('Hoàn tiền (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const stripe = new FakeStripe();
  const mail = {
    sendVerification: vi.fn(),
    sendResetPassword: vi.fn(),
    sendRefundIssued: vi.fn(),
    sendRefundRejected: vi.fn(),
  };
  const emails: string[] = [];
  const eventIds: string[] = [];
  const orderIds: string[] = [];
  let admin: TestUser;
  let teacher: TestUser;
  let learner: TestUser;
  let other: TestUser;
  let courses: { id: string; title: string }[];

  const call = (method: 'get' | 'post', path: string, cookie?: string) => {
    const r = request(app.getHttpServer())[method](path).set('Origin', FE_URL).set('CF-Connecting-IP', randomIp());
    return cookie ? r.set('Cookie', cookie) : r;
  };
  const cookieOf = (res: Response) =>
    (res.headers['set-cookie'] as unknown as string[]).map((c) => c.split(';')[0]).join('; ');
  const makeUser = async (role = 'student'): Promise<TestUser> => {
    const email = `e2e-${randomUUID()}@example.com`;
    emails.push(email);
    await call('post', '/api/auth/sign-up/email').send({ name: 'E2E', email, password: PASSWORD }).expect(200);
    await prisma.user.update({ where: { email }, data: { emailVerified: true, role } });
    const res = await call('post', '/api/auth/sign-in/email').send({ email, password: PASSWORD }).expect(200);
    return { id: res.body.user.id as string, email, cookie: cookieOf(res) };
  };

  // Đơn đã thanh toán của learner gồm các khoá cho trước (giá 499k, GV nhận 70%), kèm ghi danh như fulfill.
  const makeOrder = async (u: TestUser, courseIdx: number[], paidAt = new Date()) => {
    const lines = courseIdx.map((i) => courses[i]);
    const order = await prisma.order.create({
      data: {
        userId: u.id,
        status: 'paid',
        subtotalAmount: 499_000 * lines.length,
        totalAmount: 499_000 * lines.length,
        providerPaymentIntentId: `pi_${randomUUID()}`,
        paidAt,
        items: {
          create: lines.map((c) => ({
            courseId: c.id,
            instructorId: teacher.id,
            listPriceAmount: 499_000,
            unitPriceAmount: 499_000,
            platformFeeAmount: 149_700,
            instructorEarnAmount: 349_300,
          })),
        },
      },
      select: { id: true, items: { select: { id: true, courseId: true } } },
    });
    orderIds.push(order.id);
    await prisma.enrollment.createMany({ data: lines.map((c) => ({ userId: u.id, courseId: c.id, orderId: order.id })) });
    const byCourse = new Map(order.items.map((i) => [i.courseId, i.id]));
    return { id: order.id, items: lines.map((c) => byCourse.get(c.id)!) };
  };
  const askRefund = (u: TestUser, itemId: string, body: object = { reason: 'not_as_described', note: 'Thiếu chương 3' }) =>
    call('post', `/api/me/order-items/${itemId}/refund-request`, u.cookie).send(body);
  const requestOf = (itemId: string) => prisma.refundRequest.findUniqueOrThrow({ where: { orderItemId: itemId } });
  const itemOf = (id: string) => prisma.orderItem.findUniqueOrThrow({ where: { id }, include: { refunds: true, order: true } });
  const enrolled = (userId: string, courseId: string) => prisma.enrollment.count({ where: { userId, courseId } });
  const webhook = (type: string, obj: Stripe.Refund) => {
    const ev = signedEvent(type, obj);
    eventIds.push(ev.id);
    return request(app.getHttpServer())
      .post('/api/webhooks/stripe')
      .set('Content-Type', 'application/json')
      .set('Stripe-Signature', ev.header)
      .send(ev.payload);
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(MailService)
      .useValue(mail)
      .overrideProvider(StripeGateway)
      .useValue(stripe)
      .compile();
    app = moduleRef.createNestApplication({ bodyParser: false });
    setupApp(app);
    await app.init();
    prisma = app.get(PrismaService);
    [admin, teacher, learner, other] = await Promise.all([
      makeUser('student,admin'),
      makeUser('student,instructor'),
      makeUser(),
      makeUser(),
    ]);
    courses = await Promise.all(
      Array.from({ length: 8 }, (_, i) =>
        prisma.course.create({
          data: {
            instructorId: teacher.id,
            title: `E2E hoàn tiền ${i}`,
            slug: `e2e-refund-${randomUUID()}`,
            priceAmount: 499_000,
            status: 'published',
            publishedAt: new Date(),
          },
          select: { id: true, title: true },
        }),
      ),
    );
  }, T);

  afterAll(async () => {
    await prisma?.paymentEvent.deleteMany({ where: { eventId: { in: eventIds } } });
    await prisma?.auditLog.deleteMany({ where: { targetId: { in: orderIds } } });
    const users = await prisma?.user.findMany({ where: { email: { in: emails } }, select: { id: true } });
    const ids = users?.map((u) => u.id) ?? [];
    await prisma?.certificate.deleteMany({ where: { userId: { in: ids } } });
    await prisma?.enrollment.deleteMany({ where: { userId: { in: ids } } });
    await prisma?.order.deleteMany({ where: { id: { in: orderIds } } });
    await prisma?.payout.deleteMany({ where: { instructorId: { in: ids } } });
    await prisma?.payoutPeriod.deleteMany({ where: { period: { in: ['2019-10', '2019-11', '2019-12'] } } });
    await prisma?.course.deleteMany({ where: { instructorId: { in: ids } } });
    await prisma?.user.deleteMany({ where: { id: { in: ids } } });
    await app?.close();
  }, T);

  beforeEach(() => {
    stripe.nextRefundStatus = 'succeeded';
    stripe.failNextRefund = null;
  });

  describe('học viên gửi yêu cầu', () => {
    it('gửi được trong 7 ngày, trang đơn hàng hiện trạng thái chờ duyệt; gửi lần hai bị chặn', async () => {
      const o = await makeOrder(learner, [0]);
      const res = await askRefund(learner, o.items[0]).expect(201);
      expect(res.body).toMatchObject({ status: 'pending', reason: 'not_as_described' });
      const mine = await call('get', '/api/me/orders', learner.cookie).expect(200);
      const item = mine.body.find((x: { id: string }) => x.id === o.id).items[0];
      expect(item).toMatchObject({ id: o.items[0], refundRequest: { status: 'pending' }, refundDeadline: null });
      const again = await askRefund(learner, o.items[0]).expect(409);
      expect(again.body.code).toBe('REFUND_ALREADY_REQUESTED');
    }, T);

    it('khoá còn hạn có refundDeadline đúng 7 ngày sau lúc thanh toán', async () => {
      const paidAt = new Date(Date.now() - 2 * DAY);
      const o = await makeOrder(learner, [1], paidAt);
      const mine = await call('get', '/api/me/orders', learner.cookie).expect(200);
      const item = mine.body.find((x: { id: string }) => x.id === o.id).items[0];
      expect(new Date(item.refundDeadline).getTime()).toBe(paidAt.getTime() + 7 * DAY);
    }, T);

    it('quá 7 ngày, đơn của người khác, lý do lạ đều bị chặn', async () => {
      const old = await makeOrder(other, [0], new Date(Date.now() - 8 * DAY));
      expect((await askRefund(other, old.items[0]).expect(409)).body.code).toBe('REFUND_WINDOW_CLOSED');
      const o = await makeOrder(other, [1]);
      await askRefund(learner, o.items[0]).expect(404);
      await askRefund(other, o.items[0], { reason: 'changed_mind' }).expect(400);
    }, T);
  });

  describe('admin duyệt', () => {
    it('duyệt → Stripe hoàn nguyên giá khoá, thu quyền học, thu hồi chứng chỉ, báo học viên và giảng viên', async () => {
      const o = await makeOrder(learner, [2, 3]);
      const [itemId] = o.items;
      await prisma.course.update({ where: { id: courses[2].id }, data: { enrollmentCount: 1 } });
      await prisma.certificate.create({ data: { userId: learner.id, courseId: courses[2].id, serialNo: `E2E-${randomUUID()}` } });
      await askRefund(learner, itemId).expect(201);
      const req = await requestOf(itemId);

      const res = await call('post', `/api/admin/refund-requests/${req.id}/approve`, admin.cookie).expect(200);
      expect(res.body).toMatchObject({ status: 'succeeded', amount: 499_000 });

      const sent = stripe.refunds.get(res.body.id)!;
      expect(sent).toMatchObject({ amount: 499_000, metadata: { refundId: res.body.id, orderItemId: itemId } });
      const item = await itemOf(itemId);
      expect(item.refundedAt).not.toBeNull();
      expect(item.order.status).toBe('partially_refunded');
      expect((await requestOf(itemId)).status).toBe('approved');
      expect(await enrolled(learner.id, courses[2].id)).toBe(0);
      expect((await prisma.course.findUniqueOrThrow({ where: { id: courses[2].id } })).enrollmentCount).toBe(0);
      expect(await enrolled(learner.id, courses[3].id)).toBe(1);
      const cert = await prisma.certificate.findFirstOrThrow({ where: { userId: learner.id, courseId: courses[2].id } });
      expect(cert.revokedAt).not.toBeNull();
      const notes = await prisma.notification.findMany({ where: { type: 'refund', data: { path: ['orderItemId'], equals: itemId } } });
      expect(notes.map((n) => n.userId).sort()).toEqual([learner.id, teacher.id].sort());
      expect(mail.sendRefundIssued).toHaveBeenCalledWith(learner.email, { courseTitle: courses[2].title, amount: 499_000 });
      const log = await prisma.auditLog.findFirstOrThrow({ where: { targetId: o.id, action: 'refund_issue' } });
      expect(log.actorId).toBe(admin.id);

      // Hoàn nốt khoá còn lại (chủ động, không cần yêu cầu) → cả đơn refunded; hoàn lần nữa bị chặn.
      await call('post', `/api/admin/order-items/${o.items[1]}/refund`, admin.cookie).send({ reason: 'Khoá bị gỡ' }).expect(200);
      expect((await itemOf(o.items[1])).order.status).toBe('refunded');
      const again = await call('post', `/api/admin/order-items/${o.items[1]}/refund`, admin.cookie).send({ reason: 'x' }).expect(409);
      expect(again.body.code).toBe('ALREADY_REFUNDED');
    }, T);

    it('hai admin cùng bấm hoàn một khoá → chỉ một lần thành công', async () => {
      const o = await makeOrder(other, [4]);
      const hit = () => call('post', `/api/admin/order-items/${o.items[0]}/refund`, admin.cookie).send({ reason: 'Trùng' });
      const codes = (await Promise.all([hit(), hit()])).map((r) => r.status).sort();
      expect(codes).toEqual([200, 409]);
      expect((await itemOf(o.items[0])).refunds.filter((r) => r.status !== 'failed')).toHaveLength(1);
    }, T);

    it('học viên gọi API admin → 403', async () => {
      const o = await makeOrder(other, [5]);
      await call('post', `/api/admin/order-items/${o.items[0]}/refund`, learner.cookie).send({ reason: 'x' }).expect(403);
    }, T);
  });

  describe('từ chối', () => {
    it('từ chối kèm lý do → báo học viên, vẫn học được, không gửi lại được', async () => {
      const o = await makeOrder(other, [6]);
      await askRefund(other, o.items[0]).expect(201);
      const req = await requestOf(o.items[0]);
      await call('post', `/api/admin/refund-requests/${req.id}/reject`, admin.cookie).send({ reason: '' }).expect(400);
      await call('post', `/api/admin/refund-requests/${req.id}/reject`, admin.cookie).send({ reason: 'Đã học 90% khoá' }).expect(200);
      expect(await requestOf(o.items[0])).toMatchObject({ status: 'rejected', rejectReason: 'Đã học 90% khoá', reviewedById: admin.id });
      expect(await enrolled(other.id, courses[6].id)).toBe(1);
      expect(mail.sendRefundRejected).toHaveBeenCalledWith(other.email, { courseTitle: courses[6].title, reason: 'Đã học 90% khoá' });
      await call('post', `/api/admin/refund-requests/${req.id}/approve`, admin.cookie).expect(409);
      expect((await askRefund(other, o.items[0]).expect(409)).body.code).toBe('REFUND_ALREADY_REQUESTED');
    }, T);
  });

  describe('admin tra đơn', () => {
    it('tìm theo mã 8 ký tự cuối và email; chi tiết có trạng thái chi trả, % học, chứng chỉ; hàng đợi cũ nhất trước', async () => {
      const buyer = await makeUser();
      const o = await makeOrder(buyer, [0, 1]);
      await prisma.enrollment.updateMany({ where: { userId: buyer.id, courseId: courses[0].id, orderId: o.id }, data: { progressPct: 42.5 } });
      await askRefund(buyer, o.items[0]).expect(201);

      const byCode = await call('get', `/api/admin/orders?q=%23${o.id.slice(-8).toUpperCase()}`, admin.cookie).expect(200);
      expect(byCode.body.items.map((x: { id: string }) => x.id)).toContain(o.id);
      const byEmail = await call('get', `/api/admin/orders?q=${encodeURIComponent(buyer.email)}`, admin.cookie).expect(200);
      expect(byEmail.body.items.find((x: { id: string }) => x.id === o.id)).toMatchObject({ pendingRequests: 1, courses: expect.any(Array) });

      const d = await call('get', `/api/admin/orders/${o.id}`, admin.cookie).expect(200);
      const first = d.body.items.find((i: { id: string }) => i.id === o.items[0]);
      expect(first).toMatchObject({ settlement: 'unsettled', progressPct: 42.5, certificate: null, canRefund: true, refundRequest: { status: 'pending' } });
      expect(d.body).not.toHaveProperty('providerPaymentIntentId');

      const q = await call('get', '/api/admin/refund-requests', admin.cookie).expect(200);
      const times = q.body.items.map((r: { createdAt: string }) => new Date(r.createdAt).getTime());
      expect(times).toEqual([...times].sort((x, y) => x - y));
      expect(q.body.items.find((r: { item: { id: string } }) => r.item.id === o.items[0])).toMatchObject({ progressPct: 42.5 });
      await call('get', '/api/admin/orders', learner.cookie).expect(403);
    }, T);
  });

  // Kỳ năm 2019 để không đụng dữ liệu dev (revenue.e2e dùng 2020-01).
  describe('khấu trừ giảng viên khi chốt kỳ', () => {
    it('hoàn khi khoản chờ trả → rút ngay; đã trả → trừ ở kỳ sau, chưa đủ ngưỡng thì dồn tiếp', async () => {
      const seller = await makeUser('student,instructor');
      await prisma.instructorProfile.create({
        data: { userId: seller.id, bankBin: '970436', bankAccountNo: '0123456789', bankAccountName: 'NGUYEN VAN A' },
      });
      const course = await prisma.course.create({
        data: { instructorId: seller.id, title: 'E2E khấu trừ', slug: `e2e-claw-${randomUUID()}`, priceAmount: 499_000 },
      });
      const sell = async (paidAt: string) => {
        const o = await prisma.order.create({
          data: {
            userId: learner.id,
            status: 'paid',
            subtotalAmount: 499_000,
            totalAmount: 499_000,
            providerPaymentIntentId: `pi_${randomUUID()}`,
            paidAt: new Date(paidAt),
            items: {
              create: {
                courseId: course.id,
                instructorId: seller.id,
                listPriceAmount: 499_000,
                unitPriceAmount: 499_000,
                platformFeeAmount: 149_700,
                instructorEarnAmount: 349_300,
              },
            },
          },
          select: { id: true, items: { select: { id: true } } },
        });
        orderIds.push(o.id);
        return o.items[0].id;
      };
      const close = (period: string) => call('post', '/api/admin/payouts/close-period', admin.cookie).send({ period }).expect(200);
      const payoutOf = (period: string) => prisma.payout.findUnique({ where: { instructorId_period: { instructorId: seller.id, period } } });
      const summary = () => call('get', '/api/instructor/earnings/summary', seller.cookie).expect(200).then((r) => r.body);

      const refund = (id: string) => call('post', `/api/admin/order-items/${id}/refund`, admin.cookie).send({ reason: 'Trùng' }).expect(200);

      const b1 = await sell('2019-10-09T03:00:00Z');
      await close('2019-10');
      await refund(b1);
      expect(await payoutOf('2019-10')).toBeNull();
      const b2 = await sell('2019-10-09T04:00:00Z');
      const a1 = await sell('2019-10-10T03:00:00Z');
      await sell('2019-10-12T03:00:00Z');
      await close('2019-10');
      expect((await payoutOf('2019-10'))!.amount).toBe(3 * 349_300);
      await refund(b2);
      const oct = (await payoutOf('2019-10'))!;
      expect(oct.amount).toBe(698_600);
      expect(await prisma.orderItem.findUniqueOrThrow({ where: { id: b2 } })).toMatchObject({ payoutId: null, clawbackPayoutId: null });
      await prisma.payout.update({ where: { id: oct.id }, data: { status: 'paid', paidAt: new Date() } });

      await refund(a1);
      await prisma.orderItem.update({ where: { id: a1 }, data: { refundedAt: new Date('2019-11-05T03:00:00Z') } });
      expect((await payoutOf('2019-10'))!.amount).toBe(698_600);
      expect(await summary()).toMatchObject({ unsettled: -349_300, deductions: 349_300 });

      await sell('2019-11-10T03:00:00Z');
      await close('2019-11');
      expect(await payoutOf('2019-11')).toBeNull();
      expect((await prisma.orderItem.findUniqueOrThrow({ where: { id: a1 } })).clawbackPayoutId).toBeNull();

      await sell('2019-12-10T03:00:00Z');
      await sell('2019-12-11T03:00:00Z');
      await close('2019-12');
      const dec = (await payoutOf('2019-12'))!;
      expect(dec.amount).toBe(3 * 349_300 - 349_300);
      expect((await prisma.orderItem.findUniqueOrThrow({ where: { id: a1 } })).clawbackPayoutId).toBe(dec.id);
      const detail = await call('get', `/api/admin/payouts/${dec.id}`, admin.cookie).expect(200);
      expect(detail.body.clawbacks).toMatchObject([{ id: a1, instructorEarnAmount: 349_300 }]);
      expect(detail.body.items).toHaveLength(3);
      expect(await summary()).toMatchObject({ unsettled: 0, deductions: 0 });
    }, T);
  });

  describe('Stripe chưa xong ngay', () => {
    it('pending → webhook refund.updated succeeded mới thu quyền học; webhook gửi lại không chạy hai lần', async () => {
      stripe.nextRefundStatus = 'pending';
      const o = await makeOrder(other, [7]);
      const res = await call('post', `/api/admin/order-items/${o.items[0]}/refund`, admin.cookie).send({ reason: 'Trùng' }).expect(200);
      expect(res.body.status).toBe('pending');
      expect(await enrolled(other.id, courses[7].id)).toBe(1);

      const sr = { ...stripe.refunds.get(res.body.id)!, status: 'succeeded' } as Stripe.Refund;
      await webhook('refund.updated', sr).expect(200);
      await webhook('refund.updated', sr).expect(200);
      expect((await itemOf(o.items[0])).refundedAt).not.toBeNull();
      expect(await enrolled(other.id, courses[7].id)).toBe(0);
      const notes = await prisma.notification.count({ where: { userId: other.id, type: 'refund', data: { path: ['orderItemId'], equals: o.items[0] } } });
      expect(notes).toBe(1);
    }, T);

    it('Stripe từ chối → refund failed, yêu cầu về hàng đợi, duyệt lại được', async () => {
      const o = await makeOrder(learner, [4]);
      await askRefund(learner, o.items[0]).expect(201);
      const req = await requestOf(o.items[0]);
      stripe.failNextRefund = 'invalid';
      const res = await call('post', `/api/admin/refund-requests/${req.id}/approve`, admin.cookie).expect(502);
      expect(res.body.code).toBe('REFUND_FAILED');
      expect((await requestOf(o.items[0])).status).toBe('pending');
      expect((await itemOf(o.items[0])).refunds).toMatchObject([{ status: 'failed', requestId: null }]);
      await call('post', `/api/admin/refund-requests/${req.id}/approve`, admin.cookie).expect(200);
      expect((await itemOf(o.items[0])).refundedAt).not.toBeNull();
    }, T);

    it('mất mạng → refund giữ pending, Thử lại dùng cùng idempotency key', async () => {
      const o = await makeOrder(learner, [5]);
      stripe.failNextRefund = 'network';
      const res = await call('post', `/api/admin/order-items/${o.items[0]}/refund`, admin.cookie).send({ reason: 'Trùng' }).expect(502);
      expect(res.body.code).toBe('REFUND_PENDING');
      const [r] = (await itemOf(o.items[0])).refunds;
      expect(r).toMatchObject({ status: 'pending', providerRefundId: null });
      const ok = await call('post', `/api/admin/refunds/${r.id}/retry`, admin.cookie).expect(200);
      expect(ok.body.status).toBe('succeeded');
      await call('post', `/api/admin/refunds/${r.id}/retry`, admin.cookie).expect(409);
    }, T);
  });
});
