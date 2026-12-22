import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isCouponLive, withoutCourse, type Cart, type Coupon } from './checkout.ts';

const line = (id: string, listPrice: number, finalPrice: number) => ({
  course: { id, slug: id, title: id, thumbnailUrl: null, instructorName: 'GV' },
  listPrice,
  finalPrice,
  couponApplied: finalPrice < listPrice,
});

test('withoutCourse bỏ dòng và tính lại summary như BE (tổng các dòng)', () => {
  const cart: Cart = { items: [line('a', 500_000, 300_000), line('b', 200_000, 200_000)], summary: { subtotal: 700_000, discount: 200_000, total: 500_000 } };
  assert.deepEqual(withoutCourse(cart, 'a').summary, { subtotal: 200_000, discount: 0, total: 200_000 });
  assert.deepEqual(withoutCourse(cart, 'b').items.map((i) => i.course.id), ['a']);
  assert.deepEqual(withoutCourse(withoutCourse(cart, 'a'), 'b').summary, { subtotal: 0, discount: 0, total: 0 });
});

test('isCouponLive: tắt, hết hạn hoặc hết lượt thì không còn hiệu lực', () => {
  const now = Date.parse('2026-12-22T00:00:00Z');
  const c = { endsAt: '2026-12-23T00:00:00Z', maxRedemptions: null, redeemedCount: 5, disabledAt: null } as Coupon;
  assert.equal(isCouponLive(c, now), true);
  assert.equal(isCouponLive({ ...c, maxRedemptions: 6 }, now), true);
  assert.equal(isCouponLive({ ...c, maxRedemptions: 5 }, now), false);
  assert.equal(isCouponLive({ ...c, endsAt: '2026-12-22T00:00:00Z' }, now), false);
  assert.equal(isCouponLive({ ...c, disabledAt: '2026-12-21T00:00:00Z' }, now), false);
});
