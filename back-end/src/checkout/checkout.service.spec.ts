import { randomUUID } from 'node:crypto';
import { CheckoutService } from './checkout.service.js';

const ORDER = randomUUID();
const session = { id: 'cs_1', status: 'complete', payment_status: 'paid', payment_intent: 'pi_1', metadata: { orderId: ORDER } };

const COURSE = randomUUID();
const CODE = 'FREE100';

function setup({ commit = true, priceAmount = 0, enrolled = 0, couponLeft = true } = {}) {
  let status = 'pending';
  let inTx = false;
  const sent: { to: string; inTx: boolean }[] = [];
  const enrolls: { to: string; inTx: boolean; couponCode: string | null; listPriceAmount: number }[] = [];
  const tx = {
    $queryRaw: async (q: TemplateStringsArray) => (q.join('').includes('UPDATE coupons') && !couponLeft ? [] : [{ status }]),
    $executeRaw: async () => 0,
    course: { findFirst: async () => ({ id: COURSE, slug: 'js', title: 'JS', thumbnailUrl: null, priceAmount, instructorId: 'gv' }) },
    coupon: {
      findMany: async () => [
        { id: 'cp', courseId: COURSE, type: 'free', priceAmount: null, disabledAt: null, startsAt: new Date(0), endsAt: new Date('2999-01-01'), maxRedemptions: 5, redeemedCount: 0 },
      ],
    },
    order: { findMany: async () => [], update: async () => ((status = 'paid'), { userId: 'u', items: [{ courseId: 'c', couponId: null }] }) },
    enrollment: { count: async () => enrolled, createMany: async () => ({ count: 1 }) },
    cartItem: { deleteMany: async () => ({ count: 1 }) },
    paymentEvent: { update: async () => ({}) },
  };
  const prisma = {
    paymentEvent: { create: async () => ({}), update: async () => ({}) },
    user: { findUniqueOrThrow: async () => ({ email: 'hv@example.com' }) },
    order: {
      findUniqueOrThrow: async () => ({ user: { email: 'hv@example.com' }, paidAt: new Date(), items: [] }),
      findFirst: async () => ({ id: ORDER, status }),
    },
    $transaction: async (fn: (t: typeof tx) => Promise<unknown>) => {
      inTx = true;
      try {
        const res = await fn(tx);
        if (commit) return res;
        status = 'pending';
        throw new Error('commit hỏng');
      } finally {
        inTx = false;
      }
    },
  };
  const stripe = {
    constructEvent: () => ({ id: `evt_${randomUUID()}`, type: 'checkout.session.completed', data: { object: session } }),
    retrieveSession: async () => session,
  };
  const mail = {
    sendOrderConfirmed: async (to: string) => void sent.push({ to, inTx }),
    sendEnrolled: async (to: string, a: { couponCode: string | null; listPriceAmount: number }) =>
      void enrolls.push({ to, inTx, couponCode: a.couponCode, listPriceAmount: a.listPriceAmount }),
  };
  const service = new CheckoutService(prisma as never, stripe as never, {} as never, {} as never, mail as never);
  return { service, sent, enrolls };
}
const flush = () => new Promise((r) => setTimeout(r, 0));

describe('CheckoutService: thư xác nhận đơn hàng', () => {
  it('webhook + trang success cùng xử lý một đơn → đúng 1 thư, gửi sau khi commit', async () => {
    const { service, sent } = setup();
    await service.handleWebhook(Buffer.from(''), 'sig');
    await service.handleWebhook(Buffer.from(''), 'sig');
    await service.orderBySession('u', 'cs_1');
    await flush();
    expect(sent).toEqual([{ to: 'hv@example.com', inTx: false }]);
  });

  it('trang success về trước webhook → vẫn gửi thư', async () => {
    const { service, sent } = setup();
    await service.orderBySession('u', 'cs_1');
    await flush();
    expect(sent).toHaveLength(1);
  });

  it('transaction hỏng → không gửi thư', async () => {
    const { service, sent } = setup({ commit: false });
    await expect(service.handleWebhook(Buffer.from(''), 'sig')).rejects.toThrow('commit hỏng');
    await flush();
    expect(sent).toEqual([]);
  });
});

describe('CheckoutService: thư ghi danh khoá 0đ', () => {
  it('khoá miễn phí → 1 thư ghi danh sau khi commit, không có thư đơn hàng', async () => {
    const { service, sent, enrolls } = setup();
    expect(await service.enroll('u', COURSE, {})).toEqual({ enrolled: true });
    await flush();
    expect(enrolls).toEqual([{ to: 'hv@example.com', inTx: false, couponCode: null, listPriceAmount: 0 }]);
    expect(sent).toEqual([]);
  });

  it('khoá có phí dùng mã miễn phí → thư kèm mã và giá gốc', async () => {
    const { service, enrolls } = setup({ priceAmount: 499_000 });
    await service.enroll('u', COURSE, { couponCode: 'free100' });
    await flush();
    expect(enrolls).toEqual([{ to: 'hv@example.com', inTx: false, couponCode: CODE, listPriceAmount: 499_000 }]);
  });

  it.each([
    ['đã sở hữu khoá', { enrolled: 1 }, {}, 'Bạn đã sở hữu khoá này'],
    ['mã hết lượt', { priceAmount: 499_000, couponLeft: false }, { couponCode: CODE }, 'Coupon đã hết lượt'],
    ['khoá có phí, không có mã', { priceAmount: 499_000 }, {}, 'Khoá học có phí'],
    ['transaction hỏng', { commit: false }, {}, 'commit hỏng'],
  ])('%s → báo lỗi, không gửi thư', async (_, opts, input, message) => {
    const { service, enrolls } = setup(opts);
    await expect(service.enroll('u', COURSE, input)).rejects.toThrow(message);
    await flush();
    expect(enrolls).toEqual([]);
  });
});
